import { Injectable } from "@nestjs/common";
import { PrismaService } from "src/infrastructure/prisma/prisma.service";
import { UserDto } from "../../common/dto/user.dto";
import { Role } from "@prisma/client";

import { UserEntity } from "./entities/user.entity";

@Injectable()
export class UserService {
    constructor(private readonly prisma: PrismaService) {}

    async createUser(userDto: UserDto) {
        const data = {
            ...userDto,
            role: [userDto.telegramId ? Role.USER : Role.GUEST],
        };

        const user = await this.prisma.user.create({ data });
        return new UserEntity(user).toResponse();
    }

    async updateUser(id: string, userDto: UserDto) {
        const user = await this.prisma.user.update({
            where: {
                id,
            },
            data: {
                ...userDto,
            },
        });
        return new UserEntity(user).toResponse();
    }

    async findById(id: string): Promise<UserDto | null> {
        const user = await this.prisma.user.findUnique({
            where: {
                id,
            },
        });
        if (!user) {
            return null;
        }
        return new UserEntity(user).toResponse();
    }

    async findByTelegramId(telegramId: number): Promise<UserDto | null> {
        const user = await this.prisma.user.findUnique({
            where: {
                telegramId,
            },
        });
        if (!user) {
            return null;
        }
        return new UserEntity(user).toResponse();
    }

    async deleteUser(id: string) {
        const user = await this.prisma.user.delete({
            where: {
                id,
            },
        });

        return user ? true : false;
    }
}
