import { Module } from '@nestjs/common';
import { AdminProgressController } from './admin-progress.controller';
import { AdminProgressService } from './admin-progress.service';
import {
  CompanyProgressController,
  MyProgressController,
} from './progress.controller';
import { ProgressService } from './progress.service';
import { ProgressStatsService } from './progress-stats.service';

@Module({
  controllers: [
    MyProgressController,
    CompanyProgressController,
    AdminProgressController,
  ],
  providers: [ProgressService, ProgressStatsService, AdminProgressService],
})
export class ProgressModule {}
