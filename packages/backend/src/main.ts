// src/main.ts

import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // 設定全域前綴 (選擇性，看你原本有沒有設，通常是 /api)
  // app.setGlobalPrefix('api');

  // 啟用 CORS (允許前端連線)
  app.enableCors({
    origin: '*', // 在生產環境建議改成具體的前端網址
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    credentials: true,
  });

  // 啟用全域驗證管道 (DTO 驗證)
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  // ----------------------------------------------------
  // 關鍵修改：優先使用環境變數的 PORT，否則才用 3000
  // Render 會自動注入 PORT=3000
  // ----------------------------------------------------
  const port = process.env.PORT || 3000;

  await app.listen(port);

  console.log(`=============================================`);
  console.log(`🚀 Application is running on: http://localhost:${port}`);
  console.log(`=============================================`);
}
bootstrap();

// Force update for Render port fix