import { Body, Controller, Post, Res } from "@nestjs/common";
import { AuthService } from "./auth.service";
import { Cookies } from "src/common/decorators/cookies.decorator";
import { JwtService } from "@nestjs/jwt";
import { ConfigService } from "@nestjs/config";
import { JwtPayload } from "./dto/auth.dto";
import type { Response } from "express";
import { TelegramUserDTO } from "src/common/dto/telegram-user.dto";

const learSessionCookie = "luor_session";
@Controller("auth")
export class AuthController {
    constructor(
        private readonly authService: AuthService,
        private readonly jwtService: JwtService,
        private readonly configService: ConfigService,
    ) {}

    @Post("telegram-login")
    async telegramLogin(
        @Cookies(learSessionCookie)
        jwtToken: string,
        @Res() res: Response,
        @Body() body: TelegramUserDTO,
    ) {
        let jwtPayload: JwtPayload | null = null;
        let data: { token: string | null; statusCode: 200 | 201 } | null = null;
        try {
            jwtPayload = this.jwtService.verify<JwtPayload>(jwtToken, {
                secret: this.configService.get<string>("JWT_SECRET"),
            });
            data = await this.authService.login(body, jwtPayload);
        } catch {
            data = await this.authService.login(body);
        }
        if (data?.token) {
            res.cookie(learSessionCookie, data.token, {
                httpOnly: true,
                secure: true,
                sameSite: "lax",
                maxAge: 60 * 60 * 24 * 7,
            });
            return res.status(data.statusCode).json({ message: "Logged in successfully" });
        }
        return res.status(401).json({ message: "Failed to login" });
    }

    @Post("guest-login")
    async guestLogin(@Res() res: Response) {
        const data = await this.authService.login(null);
        if (!data) {
            return res.status(401).json({ message: "Failed to login" });
        }
        res.cookie(learSessionCookie, data.token, {
            httpOnly: true,
            secure: true,
            sameSite: "lax",
            maxAge: 60 * 60 * 24 * 365,
        });
        return res.status(data.statusCode).json({ message: "Logged in successfully" });
    }

    @Post("logout")
    async logout(@Cookies(learSessionCookie) jwtToken: string, @Res() res: Response) {
        try {
            const jwtPayload = this.jwtService.verify<JwtPayload>(jwtToken, {
                secret: this.configService.get<string>("JWT_SECRET"),
            });
            const token = this.authService.logout(jwtPayload.sub);
            res.cookie(learSessionCookie, token, {
                httpOnly: true,
                secure: true,
                sameSite: "lax",
                maxAge: 60 * 60 * 24 * 365,
            });
        } catch {
            const data = await this.authService.login(null);
            if (!data) {
                return res.status(200).json({ message: "Logged out successfully" });
            }
            res.cookie(learSessionCookie, data.token, {
                httpOnly: true,
                secure: true,
                sameSite: "lax",
                maxAge: 60 * 60 * 24 * 365,
            });
            return res.status(data.statusCode).json({ message: "Logged out successfully" });
        }
        return res.status(200).json({ message: "Logged out successfully" });
    }
}
