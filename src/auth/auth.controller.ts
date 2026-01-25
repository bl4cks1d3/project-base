import { Controller, Post, Body, UseGuards, Get, Req } from '@nestjs/common';
import { AuthService } from './auth.service';
import { JwtGuard } from './jwt.guard';
import { ApiTags, ApiOperation, ApiResponse, ApiBody, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('Authentication')
@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}


    @Post('register')
    @ApiOperation({ summary: 'Register a new user' })
    @ApiResponse({ status: 201, description: 'User successfully registered.' })
    @ApiBody({ schema: { example: { email: '<EMAIL>', password: 'password' } } })
    async register(@Body() body: { email: string; password: string }) {
       return await this.authService.register(body.email, body.password);
     }

    @Post('login')
    @ApiOperation({ summary: 'User login' })
    @ApiResponse({ status: 200, description: 'User successfully logged in.' })
    @ApiBody({ schema: { example: { email: '<EMAIL>', password: 'password' } } })
    async login(@Body() body: { email: string; password: string }) {
       return await this.authService.login(body.email, body.password);
     }
    
    @Get('profile')
    @UseGuards(JwtGuard)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Get user profile' })
    @ApiResponse({ status: 200, description: 'User profile retrieved successfully.' })
    async getProfile(@Req() req) {
      return await this.authService.me(req.user.sub);
    }
  
























}  