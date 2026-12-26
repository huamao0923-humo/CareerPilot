import type { AdminEditorialItem, Paginated } from '@careerpilot/shared';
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
import { AdminEditorialService } from './admin-editorial.service';
import { AdminEditorialQuery, EditorialActionDto } from './editorial.dto';

@Controller('admin/editorial')
@UseGuards(JwtAuthGuard, ModeratorGuard)
export class AdminEditorialController {
  constructor(private readonly editorial: AdminEditorialService) {}

  @Get()
  list(
    @Query() query: AdminEditorialQuery,
  ): Promise<Paginated<AdminEditorialItem>> {
    return this.editorial.list(query);
  }

  @Post(':id/actions')
  @HttpCode(200)
  act(
    @CurrentUser() user: User,
    @Param() { id }: IdParam,
    @Body() body: EditorialActionDto,
  ): Promise<AdminEditorialItem> {
    return this.editorial.act(user.id, id, body);
  }
}
