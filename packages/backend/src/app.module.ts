import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerModule } from '@nestjs/throttler';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AdminModule } from './admin/admin.module';
import { AuthModule } from './auth/auth.module';
import { ClientIpThrottlerGuard } from './common/client-ip-throttler.guard';
import { CompaniesModule } from './companies/companies.module';
import { databaseOptions } from './database/database.config';
import { EditorialModule } from './editorial/editorial.module';
import { HealthController } from './health/health.controller';
import { InterviewsModule } from './interviews/interviews.module';
import { JobsModule } from './jobs/jobs.module';
import { ModerationModule } from './moderation/moderation.module';
import { ProfileModule } from './profile/profile.module';
import { ProgressModule } from './progress/progress.module';
import { QaModule } from './qa/qa.module';
import { RolesModule } from './roles/roles.module';
import { StatsModule } from './stats/stats.module';
import { SubmissionsModule } from './submissions/submissions.module';
import { UsersModule } from './users/users.module';
import { WorkplaceModule } from './workplace/workplace.module';

@Module({
  imports: [
    TypeOrmModule.forRootAsync({ useFactory: databaseOptions }),
    ThrottlerModule.forRoot({
      throttlers: [{ ttl: 60_000, limit: 120 }],
      errorMessage: '操作太頻繁，請稍後再試',
    }),
    AuthModule,
    UsersModule,
    ProfileModule,
    CompaniesModule,
    RolesModule,
    StatsModule,
    SubmissionsModule,
    InterviewsModule,
    JobsModule,
    ModerationModule,
    EditorialModule,
    ProgressModule,
    QaModule,
    WorkplaceModule,
    AdminModule,
  ],
  controllers: [HealthController],
  providers: [{ provide: APP_GUARD, useClass: ClientIpThrottlerGuard }],
})
export class AppModule {}
