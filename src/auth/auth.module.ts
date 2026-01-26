import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { PrismaModule } from '../prisma/prisma.module';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { JwtStrategy } from './jwt.strategy';
import { GoogleStrategy } from './google.strategy';
import { ConfigModule, ConfigService } from '@nestjs/config';
@Module({
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy, GoogleStrategy],
  imports: [PrismaModule, ConfigModule, JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => {
        const expiresIn = configService.get<string>('JWT_EXPIRES_IN') || '365d';
        return {
          secret: configService.get<string>('JWT_SECRET') || 'default_secret_key',
          signOptions: { 
            expiresIn: expiresIn as any
          },
        };
      },
      inject: [ConfigService],
    }), PassportModule],
  exports: [JwtModule, PassportModule, AuthService,]
})
export class AuthModule {}
