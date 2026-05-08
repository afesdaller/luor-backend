import { User } from "generated/prisma/client";

export class UserEntity {
    constructor(private readonly user: User) {}

    toResponse() {
        return {
            id: this.user.id,
            role: this.user.role,
            fullName: this.user.fullName,
            phone: this.user.phone,
            city: this.user.city,
            postOffice: this.user.postOffice,
            personalDiscount: this.user.personalDiscount,
            avatar: this.user.avatar,
            birthday: this.user.birthday,
        };
    }
}
