export interface JwtPayload {
    sub: string;
    role: "guest" | "user";
    iat: number;
    exp: number;
}
