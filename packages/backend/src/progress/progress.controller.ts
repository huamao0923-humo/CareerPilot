import type { CompanyProgress, MyProgress } from '@careerpilot/shared';
import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { hours, Throttle } from '@nestjs/throttler';
import { CurrentUser } from '../auth/current-user.decorator';
import { JwtAuthGuard } from '../auth/guards';
import { IdParam } from '../common/query.dto';
import { User } from '../users/user.entity';
import { SaveProgressDto } from './progress.dto';
import { ProgressService } from './progress.service';
import { ProgressStatsService } from './progress-stats.service';

@Controller('me/progress')
@UseGuards(JwtAuthGuard)
export class MyProgressController {
  constructor(private readonly progress: ProgressService) {}

  @Get()
  list(@CurrentUser() user: User): Promise<MyProgress[]> {
    return this.progress.list(user);
  }

  /** 第一次使用時會一口氣補登手上的應徵，所以比投稿寬 */
  @Post()
  @Throttle({ default: { limit: 60, ttl: hours(1) } })
  create(
    @CurrentUser() user: User,
    @Body() body: SaveProgressDto,
  ): Promise<MyProgress> {
    return this.progress.create(user, body);
  }

  @Put(':id')
  update(
    @CurrentUser() user: User,
    @Param() { id }: IdParam,
    @Body() body: SaveProgressDto,
  ): Promise<MyProgress> {
    return this.progress.update(user, id, body);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@CurrentUser() user: User, @Param() { id }: IdParam): Promise<void> {
    return this.progress.remove(user.id, id);
  }
}

@Controller('companies/:id/progress')
export class CompanyProgressController {
  constructor(private readonly stats: ProgressStatsService) {}

  @Get()
  get(@Param() { id }: IdParam): Promise<CompanyProgress> {
    return this.stats.forCompany(id);
  }
}
