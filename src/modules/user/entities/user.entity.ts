import { User } from "@prisma/client";

import { UserDto } from "src/common/dto/user.dto";

export class UserEntity {
    constructor(private readonly user: User) {}

    toResponse(): UserDto {
        return {
            id: this.user.id,
            role: this.user.role,
            firstName: this.user.firstName || undefined,
            lastName: this.user.lastName || undefined,
            telegramId: this.user.telegramId || undefined,
            telegramUsername: this.user.telegramUsername || undefined,
            phone: this.user.phone || undefined,
            city: this.user.city || undefined,
            postOffice: this.user.postOffice || undefined,
            avatar: this.user.avatar || undefined,
            birthday: this.user.birthday || undefined,
        };
    }
}
