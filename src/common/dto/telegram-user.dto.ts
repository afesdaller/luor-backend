import { IsNumber, IsOptional, IsString, IsUrl } from "class-validator";

export class TelegramUserDTO {
    @IsNumber()
    id: number;

    @IsString()
    first_name: string;

    @IsOptional()
    @IsString()
    last_name?: string;

    @IsOptional()
    @IsString()
    username?: string;

    @IsOptional()
    @IsUrl()
    photo_url?: string;

    @IsNumber()
    auth_date: number;

    @IsString()
    hash: string;
}
