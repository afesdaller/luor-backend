import {
    IsArray,
    IsDate,
    IsEnum,
    IsNumber,
    IsOptional,
    IsPhoneNumber,
    IsString,
    IsUrl,
    IsUUID,
} from "class-validator";
import { Type } from "class-transformer";
import { Role } from "@prisma/client";

export class UserDto {
    @IsOptional()
    @IsUUID()
    id?: string;

    @IsOptional()
    @IsArray()
    @IsEnum(Role, { each: true })
    role?: Role[];

    @IsOptional()
    @IsString()
    firstName?: string;

    @IsOptional()
    @IsString()
    lastName?: string;

    @IsOptional()
    @IsNumber()
    telegramId?: number;

    @IsOptional()
    @IsString()
    telegramUsername?: string;

    @IsOptional()
    @IsPhoneNumber()
    phone?: string;

    @IsOptional()
    @IsString()
    city?: string;

    @IsOptional()
    @IsString()
    postOffice?: string;

    @IsOptional()
    @IsUrl()
    avatar?: string;

    @IsOptional()
    @IsDate()
    @Type(() => Date)
    birthday?: Date;
}
