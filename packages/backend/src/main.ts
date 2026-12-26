import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { configureApp } from './app.setup';
import { openAccessUntil } from './common/open-access';
import { readAppEnv } from './config/env';
import { dailyQuestionLimit } from './qa/daily-question-limit';

async function bootstrap() {
  const { port } = readAppEnv();
  openAccessUntil(); // 日期填錯就不啟動，不要等到有人登入才出錯
  dailyQuestionLimit();
  const app = await NestFactory.create(AppModule, { abortOnError: false });
  configureApp(app);
  app.enableShutdownHooks();
  // 本機有密碼公開的測試審核員（seed:dev），不讓同網路的人連進來
  if (process.env.NODE_ENV === 'production') await app.listen(port);
  else await app.listen(port, '127.0.0.1');
  new Logger('Bootstrap').log(`Listening on port ${port}`);
}

bootstrap().catch((error: unknown) => {
  new Logger('Bootstrap').error(
    error instanceof Error ? error.message : String(error),
  );
  process.exit(1);
});
