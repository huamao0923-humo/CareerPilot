import type {
  AdminProgress,
  Paginated,
  ProgressReviewResult,
} from '@careerpilot/shared';
import {
  Body,
  Controller,
  Get,
  HttpCode,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { CurrentUser } from '../auth/current-user.decorator';
import { JwtAuthGuard, ModeratorGuard } from '../auth/guards';
import { User } from '../users/user.entity';
import { AdminProgressService } from './admin-progress.service';
import { AdminProgressQuery, ProgressReviewDto } from './progress.dto';

@Controller('admin/progress')
@UseGuards(JwtAuthGuard, ModeratorGuard)
export class AdminProgressController {
  constructor(private readonly progress: AdminProgressService) {}

  @Get()
  list(@Query() query: AdminProgressQuery): Promise<Paginated<AdminProgress>> {
    return this.progress.list(query);
  }

  @Post('actions')
  @HttpCode(200)
  act(
    @CurrentUser() user: User,
    @Body() body: ProgressReviewDto,
  ): Promise<ProgressReviewResult> {
    return this.progress.act(user.id, body);
  }
}
