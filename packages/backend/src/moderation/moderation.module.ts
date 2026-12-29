import { Module } from '@nestjs/common';
import { MailModule } from '../mail/mail.module';
import { AdminController } from './admin.controller';
import { ModerationService } from './moderation.service';
import { ReportsController } from './reports.controller';

@Module({
  imports: [MailModule],
  controllers: [ReportsController, AdminController],
  providers: [ModerationService],
  exports: [ModerationService],
})
export class ModerationModule {}
