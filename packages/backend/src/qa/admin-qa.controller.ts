import type { AdminQaPost, Paginated } from '@careerpilot/shared';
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
import { AdminQaService } from './admin-qa.service';
import { AdminQaQuery, QaActionDto } from './qa.dto';

@Controller('admin/qa')
@UseGuards(JwtAuthGuard, ModeratorGuard)
export class AdminQaController {
  constructor(private readonly qa: AdminQaService) {}

  @Get()
  list(@Query() query: AdminQaQuery): Promise<Paginated<AdminQaPost>> {
    return this.qa.list(query);
  }

  @Post(':id/actions')
  @HttpCode(200)
  act(
    @CurrentUser() user: User,
    @Param() { id }: IdParam,
    @Body() { action, note }: QaActionDto,
  ): Promise<AdminQaPost> {
    return this.qa.act(user.id, id, action, note || null);
  }
}
