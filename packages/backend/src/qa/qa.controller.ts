import type { MyQaPost, RoleQa } from '@careerpilot/shared';
import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { hours, Throttle } from '@nestjs/throttler';
import { CurrentUser } from '../auth/current-user.decorator';
import { JwtAuthGuard } from '../auth/guards';
import { IdParam, PageQuery } from '../common/query.dto';
import { User } from '../users/user.entity';
import { CreateAnswerDto, CreateQuestionDto } from './qa.dto';
import { QaService } from './qa.service';

@Controller('roles/:slug')
export class RoleQaController {
  constructor(private readonly qa: QaService) {}

  @Get('qa')
  list(
    @Param('slug') slug: string,
    @Query() query: PageQuery,
  ): Promise<RoleQa> {
    return this.qa.forRole(slug, query);
  }

  @Post('questions')
  @UseGuards(JwtAuthGuard)
  @Throttle({ default: { limit: 10, ttl: hours(1) } })
  createQuestion(
    @CurrentUser() user: User,
    @Param('slug') slug: string,
    @Body() { body }: CreateQuestionDto,
  ): Promise<MyQaPost> {
    return this.qa.createQuestion(user.id, slug, body);
  }

  @Post('answers')
  @UseGuards(JwtAuthGuard)
  @Throttle({ default: { limit: 10, ttl: hours(1) } })
  createAnswer(
    @CurrentUser() user: User,
    @Param('slug') slug: string,
    @Body() body: CreateAnswerDto,
  ): Promise<MyQaPost> {
    return this.qa.createAnswer(user.id, slug, body);
  }
}

@Controller('me/qa')
@UseGuards(JwtAuthGuard)
export class MyQaController {
  constructor(private readonly qa: QaService) {}

  @Get()
  list(@CurrentUser() user: User): Promise<MyQaPost[]> {
    return this.qa.listMine(user.id);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@CurrentUser() user: User, @Param() { id }: IdParam): Promise<void> {
    return this.qa.remove(user.id, id);
  }
}
