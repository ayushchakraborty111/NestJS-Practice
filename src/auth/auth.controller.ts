import { Controller, Post, Body, Req } from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { JwtService } from '@nestjs/jwt';
import { RefreshTokenDto } from './dto/refresh-token.dto';

@Controller('auth')
export class AuthController {
    constructor(private authService: AuthService,
        private jwtService: JwtService,
    ) { }

    @Post('register')
    register(@Body() dto: RegisterDto) {
        return this.authService.register(dto);
    }

    @Post('login')
    login(@Body() dto: LoginDto) {
        return this.authService.login(dto.email, dto.password);
    }

    @Post('refresh')
    refresh(
        @Body() dto: RefreshTokenDto,
        @Req() req,
    ) {
        const payload = this.jwtService.verify(dto.refreshToken, {
            secret: 'refresh_secret',
        });

        return this.authService.refreshTokens(payload.sub, dto.refreshToken);
    }
}
