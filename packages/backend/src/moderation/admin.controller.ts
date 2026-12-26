import type {
  AdminReport,
  AdminSubmission,
  Paginated,
} from '@careerpilot/shared';
import {
  Body,
  Controller,
  Get,
  HttpCode,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { CurrentUser } from '../auth/current-user.decorator';
import { JwtAuthGuard, ModeratorGuard } from '../auth/guards';
import { IdParam } from '../common/query.dto';
import { User } from '../users/user.entity';
import {
  AdminReportsQuery,
  AdminSubmissionsQuery,
  ModerationActionDto,
  ResolveReportDto,
} from './moderation.dto';
import { ModerationService } from './moderation.service';

@Controller('admin')
@UseGuards(JwtAuthGuard, ModeratorGuard)
export class AdminController {
  constructor(private readonly moderation: ModerationService) {}

  @Get('submissions')
  submissions(
    @Query() query: AdminSubmissionsQuery,
  ): Promise<Paginated<AdminSubmission>> {
    return this.moderation.listSubmissions(query);
  }

  @Post('submissions/:id/actions')
  @HttpCode(200)
  act(
    @CurrentUser() user: User,
    @Param() { id }: IdParam,
    @Body() { action, note }: ModerationActionDto,
  ): Promise<AdminSubmission> {
    return this.moderation.act(user.id, id, action, note || null);
  }

  @Get('reports')
  reports(@Query() query: AdminReportsQuery): Promise<Paginated<AdminReport>> {
    return this.moderation.listReports(query);
  }

  @Post('reports/:id/resolve')
  @HttpCode(200)
  resolve(
    @CurrentUser() user: User,
    @Param() { id }: IdParam,
    @Body() { resolution }: ResolveReportDto,
  ): Promise<AdminReport> {
    return this.moderation.resolveReport(user.id, id, resolution);
  }
}
