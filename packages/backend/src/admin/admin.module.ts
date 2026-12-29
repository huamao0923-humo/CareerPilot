import { Module } from '@nestjs/common';
import { ModerationModule } from '../moderation/moderation.module';
import { QaModule } from '../qa/qa.module';
import { AdminCompaniesService } from './admin-companies.service';
import { AdminLogsService } from './admin-logs.service';
import { AdminMembersService } from './admin-members.service';
import { AdminOverviewService } from './admin-overview.service';
import { ConsoleController, OverviewController } from './console.controller';
import { MemberContentController } from './member-content.controller';

@Module({
  imports: [ModerationModule, QaModule],
  controllers: [OverviewController, ConsoleController, MemberContentController],
  providers: [
    AdminCompaniesService,
    AdminLogsService,
    AdminMembersService,
    AdminOverviewService,
  ],
})
export class AdminModule {}
