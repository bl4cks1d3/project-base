import {
  Injectable,
  UnauthorizedException,
  Logger,
  HttpException,
  HttpStatus,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';
import { JwtService } from '@nestjs/jwt';
import { hashPassword, verifyPassword } from './bcrypt.provider';



@Injectable()
export class AuthService {
    private readonly logger = new Logger(JwtService.name);
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {}

  async register(email: string, password: string) {
    const existingUser = await this.prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      throw new HttpException('User already exists', HttpStatus.CONFLICT);
    }

    const hashedPassword = await hashPassword(password);

    const user = await this.prisma.user.create({
      data: {
        email,
        passwordHash: hashedPassword,
        authProvider: 'EMAIL',
      } as any,
    });

    const payload = { sub: user.id };
    const token = this.jwtService.sign(payload);

    return { user, token };
  }

    async login(email: string, password: string) {
    const user = await this.prisma.user.findUnique({
      where: { email },
    });

    if (!user || !user.passwordHash) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isPasswordValid = await verifyPassword(password, user.passwordHash);

    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const payload = { sub: user.id };
    const token = this.jwtService.sign(payload);

    return { user, token };
  }
  async me(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user;
}

  async findOrCreateOAuthUser(email: string) {
    let user = await this.prisma.user.findUnique({ where: { email } });
    if (user) return user;

    user = await this.prisma.user.create({
      data: {
        email,
        passwordHash: null,
        authProvider: 'GOOGLE',
        emailVerified: true,
      } as any,
    });

    return user;
  }

  async loginWithOAuth(email: string) {
    const user = await this.findOrCreateOAuthUser(email);
    const payload = { sub: user.id };
    const token = this.jwtService.sign(payload);
    return { token };
  }
}