import { IsDate, IsOptional, IsPhoneNumber, IsString } from "class-validator";

export class UserDto {
    @IsString()
    @IsOptional()
    fullname: string;

    @IsString()
    @IsOptional()
    telegramId: string;

    @IsString()
    @IsOptional()
    telegramUsername: string;

    @IsString()
    @IsOptional()
    city: string;

    @IsString()
    @IsOptional()
    postOffice: string;

    @IsPhoneNumber("UA")
    @IsOptional()
    phone: string;

    @IsString()
    @IsOptional()
    avatar: string;

    @IsDate()
    @IsOptional()
    birthday: Date;
}
