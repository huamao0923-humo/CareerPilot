import type {
  InterviewDetail,
  InterviewListItem,
  Paginated,
} from '@careerpilot/shared';
import {
  Controller,
  Get,
  NotFoundException,
  Param,
  ParseUUIDPipe,
  Query,
  UseGuards,
} from '@nestjs/common';
import { CurrentUser } from '../auth/current-user.decorator';
import { OptionalJwtAuthGuard } from '../auth/guards';
import { User } from '../users/user.entity';
import { InterviewListQuery } from './interviews.dto';
import { InterviewsService } from './interviews.service';

const publicIdPipe = new ParseUUIDPipe({
  exceptionFactory: () => new NotFoundException('找不到這篇面試心得'),
});

@Controller('interviews')
export class InterviewsController {
  constructor(private readonly interviews: InterviewsService) {}

  @Get()
  list(
    @Query() query: InterviewListQuery,
  ): Promise<Paginated<InterviewListItem>> {
    return this.interviews.list(query);
  }

  @Get(':publicId')
  @UseGuards(OptionalJwtAuthGuard)
  detail(
    @Param('publicId', publicIdPipe) publicId: string,
    @CurrentUser() user: User | null,
  ): Promise<InterviewDetail> {
    return this.interviews.detail(publicId, user);
  }
}
