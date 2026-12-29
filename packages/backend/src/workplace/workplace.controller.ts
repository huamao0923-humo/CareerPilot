import type {
  AdminWorkplace,
  CompanyWorkplace,
  MyWorkplace,
  Paginated,
  ProgressReviewResult,
} from '@careerpilot/shared';
import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { hours, Throttle } from '@nestjs/throttler';
import { CurrentUser } from '../auth/current-user.decorator';
import { JwtAuthGuard, ModeratorGuard } from '../auth/guards';
import { IdParam } from '../common/query.dto';
import {
  AdminProgressQuery,
  ProgressReviewDto,
} from '../progress/progress.dto';
import { User } from '../users/user.entity';
import { AdminWorkplaceService } from './admin-workplace.service';
import { CreateWorkplaceDto, SaveWorkplaceDto } from './workplace.dto';
import { WorkplaceService } from './workplace.service';

/** :id 為公司編號，一人一家公司只有一筆 */
@Controller('me/workplace')
@UseGuards(JwtAuthGuard)
export class MyWorkplaceController {
  constructor(private readonly workplace: WorkplaceService) {}

  @Get()
  list(@CurrentUser() user: User): Promise<MyWorkplace[]> {
    return this.workplace.list(user);
  }

  /** 清單上沒有的公司 */
  @Post()
  @Throttle({ default: { limit: 30, ttl: hours(1) } })
  create(
    @CurrentUser() user: User,
    @Body() body: CreateWorkplaceDto,
  ): Promise<MyWorkplace> {
    return this.workplace.create(user, body);
  }

  @Put(':id')
  @Throttle({ default: { limit: 30, ttl: hours(1) } })
  save(
    @CurrentUser() user: User,
    @Param() { id }: IdParam,
    @Body() body: SaveWorkplaceDto,
  ): Promise<MyWorkplace> {
    return this.workplace.save(user, id, body);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@CurrentUser() user: User, @Param() { id }: IdParam): Promise<void> {
    return this.workplace.remove(user.id, id);
  }
}

@Controller('companies/:id/workplace')
export class CompanyWorkplaceController {
  constructor(private readonly workplace: WorkplaceService) {}

  @Get()
  get(@Param() { id }: IdParam): Promise<CompanyWorkplace> {
    return this.workplace.forCompany(id);
  }
}

@Controller('admin/workplace')
@UseGuards(JwtAuthGuard, ModeratorGuard)
export class AdminWorkplaceController {
  constructor(private readonly workplace: AdminWorkplaceService) {}

  @Get()
  list(@Query() query: AdminProgressQuery): Promise<Paginated<AdminWorkplace>> {
    return this.workplace.list(query);
  }

  @Post('actions')
  @HttpCode(200)
  act(
    @CurrentUser() user: User,
    @Body() body: ProgressReviewDto,
  ): Promise<ProgressReviewResult> {
    return this.workplace.act(user.id, body);
  }
}
