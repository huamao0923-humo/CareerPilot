import { Module } from '@nestjs/common';
import { EditorialModule } from '../editorial/editorial.module';
import { StatsModule } from '../stats/stats.module';
import { CompaniesController } from './companies.controller';
import { CompaniesService } from './companies.service';

@Module({
  imports: [StatsModule, EditorialModule],
  controllers: [CompaniesController],
  providers: [CompaniesService],
})
export class CompaniesModule {}
