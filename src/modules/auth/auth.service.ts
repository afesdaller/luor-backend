import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { JwtService } from "@nestjs/jwt";
import { JwtPayload } from "./dto/auth.dto";
import { UserService } from "../user/user.service";
import { Role } from "@prisma/client";

import { createHash, createHmac } from "node:crypto";
import { TelegramUserDTO } from "src/common/dto/telegram-user.dto";
import { UserDto } from "src/common/dto/user.dto";

const sevenDays = 604800;
const oneDay = 86400;
const bearerPrefix = "Bearer ";

@Injectable()
export class AuthService {
    constructor(
        private readonly jwtService: JwtService,
        private readonly configService: ConfigService,
        private readonly userService: UserService,
    ) {}

    async login(
        data: TelegramUserDTO | null,
        jwtPayload?: JwtPayload,
    ): Promise<{ token: string | null; statusCode: 200 | 201 } | null> {
        if (data) {
            if (!this.validateTelegramHash(data)) {
                return null;
            }
            const role: Role[] =
                this.configService.get<string>("ADMIN_TELEGRAM_USERNAME") === data.username
                    ? [Role.ADMIN, Role.USER, Role.GUEST]
                    : [Role.USER, Role.GUEST];
            const userDto: UserDto = {
                firstName: data.first_name,
                lastName: data.last_name,
                telegramId: data.id,
                telegramUsername: data.username,
                avatar: data.photo_url,
                role: role,
            };

            if (jwtPayload) {
                const user = await this.userService.findById(jwtPayload.sub);
                if (!user) {
                    await this.userService.createUser(userDto);
                    return {
                        token: bearerPrefix + this.signToken(jwtPayload.sub, "user", "7d"),
                        statusCode: 201,
                    };
                }

                if (user.telegramId) {
                    return {
                        token: bearerPrefix + this.signToken(jwtPayload.sub, "user", "7d"),
                        statusCode: 200,
                    };
                } else {
                    userDto.firstName = user.firstName || data.first_name;
                    userDto.lastName = user.lastName || data.last_name;
                    userDto.avatar = user.avatar || data.photo_url;
                    await this.userService.updateUser(user.id!, userDto);
                    return {
                        token: bearerPrefix + this.signToken(jwtPayload.sub, "user", "7d"),
                        statusCode: 200,
                    };
                }
            } else {
                const user = await this.userService.findByTelegramId(data.id);
                if (user) {
                    return {
                        token: bearerPrefix + this.signToken(user.id!, "user", "7d"),
                        statusCode: 200,
                    };
                } else {
                    const newUser = await this.userService.createUser(userDto);
                    return {
                        token: bearerPrefix + this.signToken(newUser.id!, "user", "7d"),
                        statusCode: 201,
                    };
                }
            }
        } else {
            if (jwtPayload) {
                return { token: this.updateLogin(jwtPayload), statusCode: 200 };
            } else {
                const userDto: UserDto = {
                    role: [Role.GUEST],
                };
                const newUser = await this.userService.createUser(userDto);
                return {
                    token: bearerPrefix + this.signToken(newUser.id!, "guest", "365d"),
                    statusCode: 201,
                };
            }
        }
    }

    logout(userId: string) {
        return bearerPrefix + this.signToken(userId, "guest", "365d");
    }

    updateLogin(jwtPayload: JwtPayload): string | null {
        const now = Math.floor(Date.now() / 1000);

        if (jwtPayload.role === "guest") {
            if (jwtPayload.exp - now < sevenDays) {
                return bearerPrefix + this.signToken(jwtPayload.sub, "guest", "365d");
            }
        } else {
            if (jwtPayload.exp - now < oneDay) {
                return bearerPrefix + this.signToken(jwtPayload.sub, "user", "7d");
            }
        }
        return null;
    }

    private signToken(id: string, role: "user" | "guest", expiresIn: "365d" | "7d") {
        return this.jwtService.sign(
            {
                sub: id,
                role,
            },
            {
                secret: this.configService.get<string>("JWT_SECRET"),
                expiresIn,
            },
        );
    }

    private validateTelegramHash(data: TelegramUserDTO) {
        const BOT_TOKEN = this.configService.get<string>("TELEGRAM_API_TOKEN");
        if (!BOT_TOKEN) {
            return false;
        }

        const { hash, ...dataToVerify } = data;
        const rawData: Record<string, string | number | undefined> = dataToVerify;
        const checkString = Object.keys(rawData)
            .sort()
            .filter((key) => rawData[key] !== undefined)
            .map((key) => `${key}=${rawData[key]}`)
            .join("\n");
        const secretKey = createHash("sha256").update(BOT_TOKEN).digest();
        const hmac = createHmac("sha256", secretKey).update(checkString).digest("hex");
        if (hmac !== hash) {
            return false;
        }

        const nowInSeconds = Math.floor(Date.now() / 1000);
        if (nowInSeconds - data.auth_date > oneDay) {
            return false;
        }

        return true;
    }
}
