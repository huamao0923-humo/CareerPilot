import { Module } from '@nestjs/common';
import { AdminWorkplaceService } from './admin-workplace.service';
import {
  AdminWorkplaceController,
  CompanyWorkplaceController,
  MyWorkplaceController,
} from './workplace.controller';
import { WorkplaceService } from './workplace.service';

@Module({
  controllers: [
    MyWorkplaceController,
    CompanyWorkplaceController,
    AdminWorkplaceController,
  ],
  providers: [WorkplaceService, AdminWorkplaceService],
})
export class WorkplaceModule {}
