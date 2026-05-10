// Path: src/companies/companies.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { HttpModule } from '@nestjs/axios';

import { CompaniesService } from './companies.service';
import { CompaniesController } from './companies.controller';
import { Company } from './entities/company.entity';
// 🔥 關鍵引入：為了配合 CompaniesService 的重構，必須引入這兩個實體
import { Interview } from '../interviews/entities/interview.entity';
import { WorkShare } from '../work-shares/entities/work-share.entity';
import { Post } from '../posts/entities/post.entity';

import { StatsService } from './stats.service';
import { StatsController } from './stats.controller';
import { GovernmentDataService } from './government-data.service';

@Module({
  imports: [
    // 🔥 修正：將 Company, Interview, WorkShare, Post 註冊進來，讓 Repository 可以被注入
    TypeOrmModule.forFeature([
      Company,
      Interview,
      WorkShare,
      Post,
    ]),
    HttpModule,
  ],
  controllers: [
    CompaniesController, 
    StatsController
  ],
  providers: [
    CompaniesService, 
    StatsService,
    GovernmentDataService
  ],
  exports: [CompaniesService],
})
export class CompaniesModule {}