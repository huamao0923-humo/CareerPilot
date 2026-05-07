// Path: src/app.module.ts

import { Logger, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';

import { AppController } from './app.controller';
import { AppService } from './app.service';

// --- 業務邏輯模組 ---
import { UsersModule } from './users/users.module';
import { PostsModule } from './posts/posts.module'; 
import { AuthModule } from './auth/auth.module';
import { CompaniesModule } from './companies/companies.module';
import { SeedingModule } from './seeding/seeding.module';
import { MailModule } from './mail/mail.module'; 

import { InterviewsModule } from './interviews/interviews.module';
import { WorkSharesModule } from './work-shares/work-shares.module';

// --- 顯式引入所有實體 ---
import { User } from './users/entities/user.entity';
import { Post } from './posts/entities/post.entity';
import { Company } from './companies/entities/company.entity';
import { UserUnlock } from './user-unlock/entities/user-unlock.entity';
import { Interview } from './interviews/entities/interview.entity';
import { WorkShare } from './work-shares/entities/work-share.entity';

@Module({
  imports: [
    // 1. 設定 ConfigModule (讀取 .env)
    ConfigModule.forRoot({
      isGlobal: true, 
      ignoreEnvFile: process.env.NODE_ENV === 'production', 
    }),

    // 2. 設定 TypeOrm (資料庫連線)
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const logger = new Logger('Database');
        const isProduction = configService.get<string>('NODE_ENV') === 'production';
        const databaseUrl = configService.get<string>('DATABASE_URL');

        const entityConfig = {
          entities: [User, Post, Company, UserUnlock, Interview, WorkShare],
          autoLoadEntities: true,
          synchronize: !isProduction,
          logging: (!isProduction ? ['error', 'warn'] : ['error']) as any,
        };

        if (databaseUrl) {
          if (!isProduction) {
            logger.log(`Using DATABASE_URL (env=${isProduction ? 'production' : 'development'}, synchronize=${!isProduction})`);
          }
          return {
            type: 'postgres',
            url: databaseUrl,
            ssl: true,
            extra: { ssl: { rejectUnauthorized: false } },
            ...entityConfig,
          };
        }

        const dbName = configService.get<string>('DB_NAME');
        if (!isProduction) {
          logger.log(`Using individual env vars (DB_NAME=${dbName ?? '<unset>'})`);
        }
        return {
          type: 'postgres',
          host: configService.get<string>('DB_HOST') || 'localhost',
          port: parseInt(configService.get<string>('DB_PORT') || '5432', 10),
          username: configService.get<string>('DB_USERNAME') || 'sowuser',
          password: configService.get<string>('DB_PASSWORD') || 'password123',
          database: dbName || 'taiwan_sow_db',
          ...entityConfig,
        };
      },
    }),

    // --- 註冊功能模組 ---
    UsersModule,
    PostsModule,
    AuthModule,
    CompaniesModule,
    SeedingModule,
    MailModule,
    InterviewsModule,
    WorkSharesModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}