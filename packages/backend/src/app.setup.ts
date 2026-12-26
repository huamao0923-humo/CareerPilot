import { type INestApplication, ValidationPipe } from '@nestjs/common';
import helmet from 'helmet';
import { ApiErrorFilter } from './common/api-error.filter';
import { readAppEnv } from './config/env';

/** main.ts 與 e2e 測試共用，確保測到的就是實際設定。 */
export function configureApp(app: INestApplication): void {
  app.use(helmet());
  app.enableCors({
    origin: readAppEnv().corsOrigins,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  });
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );
  app.useGlobalFilters(new ApiErrorFilter());
}
