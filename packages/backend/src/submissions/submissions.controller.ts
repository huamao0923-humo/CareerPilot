import type { MySubmission } from '@careerpilot/shared';
import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import { hours, Throttle } from '@nestjs/throttler';
import { CurrentUser } from '../auth/current-user.decorator';
import { JwtAuthGuard } from '../auth/guards';
import { IdParam } from '../common/query.dto';
import { User } from '../users/user.entity';
import { CreateSubmissionDto } from './submissions.dto';
import { SubmissionsService } from './submissions.service';

@Controller()
@UseGuards(JwtAuthGuard)
export class SubmissionsController {
  constructor(private readonly submissions: SubmissionsService) {}

  @Post('submissions')
  @Throttle({ default: { limit: 10, ttl: hours(1) } })
  create(
    @CurrentUser() user: User,
    @Body() body: CreateSubmissionDto,
  ): Promise<MySubmission> {
    return this.submissions.create(user.id, body);
  }

  @Get('me/submissions')
  list(@CurrentUser() user: User): Promise<MySubmission[]> {
    return this.submissions.list(user.id);
  }

  @Delete('me/submissions/:id')
  @HttpCode(204)
  remove(@CurrentUser() user: User, @Param() { id }: IdParam): Promise<void> {
    return this.submissions.remove(user.id, id);
  }

  @Post('me/submissions/:id/confirm')
  @HttpCode(200)
  confirm(
    @CurrentUser() user: User,
    @Param() { id }: IdParam,
  ): Promise<MySubmission> {
    return this.submissions.confirm(user.id, id);
  }
}
