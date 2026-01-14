import { ForbiddenException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from 'src/users/users.service';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
    constructor(
        private usersService: UsersService,
        private jwtService: JwtService,
    ) { }

    async register(data: any) {
        const hashedPassword = await bcrypt.hash(data.password, 10);
        return this.usersService.create({
            ...data,
            password: hashedPassword
        })
    }

    async login(email: string, password: string) {
        const user = await this.usersService.findByEmail(email);
        if (!user) throw new UnauthorizedException();

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) throw new UnauthorizedException();

        const tokens = await this.generateTokens(user._id.toString(), user.email);

        // store hashed refresh token
        const hashedRT = await bcrypt.hash(tokens.refreshToken, 10);
        user.refreshToken = hashedRT;
        await user.save();

        return tokens;
    }

    async generateTokens(userId: string, email: string) {
        const payload = { sub: userId, email };

        const accessToken = this.jwtService.sign(payload, {
            secret: 'access_secret',
            expiresIn: '5m',
        });

        const refreshToken = this.jwtService.sign(payload, {
            secret: 'refresh_secret',
            expiresIn: '6m',
        });

        return { accessToken, refreshToken };
    }

    async refreshTokens(userId: string, refreshToken: string) {
        const user = await this.usersService.findById(userId);
        if (!user || !user.refreshToken)
            throw new ForbiddenException('Access denied');

        const rtMatches = await bcrypt.compare(
            refreshToken,
            user.refreshToken,
        );

        if (!rtMatches)
            throw new ForbiddenException('Invalid refresh token');

        const tokens = await this.generateTokens(user._id.toString(), user.email);

        user.refreshToken = await bcrypt.hash(tokens.refreshToken, 10);
        await user.save();

        return tokens;
    }

    async logout(userId: string) {
        return this.usersService.update(userId, { refreshToken: null });
    }

}
