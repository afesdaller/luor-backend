import { NestFactory } from "@nestjs/core";
import { ConfigService } from "@nestjs/config";
import { AppModule } from "./app.module";
import { SwaggerModule, DocumentBuilder } from "@nestjs/swagger";
import { ValidationPipe } from "@nestjs/common";
import cookieParser from "cookie-parser";

// async function sendOrderNotification(telegramId: string, orderId: string) {
//     const botToken = "8013977872:AAGsZn51AMd5TspxhnXBJpItBcxnu3_jCF8";
//     const message = `✨ Ваше замовлення №${orderId} вже готується до відправки! Дякуємо, що обрали Lumia.`;

//     const response = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({
//             chat_id: telegramId, // Тот самый ID, который мы получили при входе
//             text: message,
//             parse_mode: "HTML", // Можно добавлять жирный текст, ссылки и т.д.
//         }),
//     });
//     const errorData = await response.json();
//     console.log("Telegram API Error:", errorData);
//     console.log(response);
// }

async function bootstrap() {
    const app = await NestFactory.create(AppModule);
    const configService = app.get(ConfigService);
    const port = configService.get<number>("PORT") || 5000;
    app.setGlobalPrefix("api/v1");
    app.enableCors();
    app.useGlobalPipes(
        new ValidationPipe({
            whitelist: true,
            forbidNonWhitelisted: true,
            transform: true,
        }),
    );
    app.use(cookieParser());
    const config = new DocumentBuilder()
        .setTitle("Luor API")
        .setDescription("Документация API для Luor")
        .setVersion("1.0")
        .build();
    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup("api/docs", app, document);
    await app.listen(port);
    console.log(`Application is running on: http://localhost:${port}/api/v1`);
    console.log(`Swagger UI: http://localhost:${port}/api/docs`);
}

bootstrap().catch((err) => {
    console.error("Application failed to start", err);
});
