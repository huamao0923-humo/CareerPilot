import type {
  AdminMember,
  AdminQaPost,
  AdminSubmission,
  Paginated,
} from '@careerpilot/shared';
import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard, OwnerGuard } from '../auth/guards';
import { IdParam, PageQuery } from '../common/query.dto';
import { ModerationService } from '../moderation/moderation.service';
import { AdminQaService } from '../qa/admin-qa.service';
import { AdminMembersService } from './admin-members.service';

/**
 * 會員與他寫的內容，只開放給最高管理員。
 * 應徵紀錄、工作體驗與個人資料不在這裡：填寫時已承諾站方看不到是誰的。
 */
@Controller('admin/members/:id')
@UseGuards(JwtAuthGuard, OwnerGuard)
export class MemberContentController {
  constructor(
    private readonly members: AdminMembersService,
    private readonly moderation: ModerationService,
    private readonly qa: AdminQaService,
  ) {}

  @Get()
  member(@Param() { id }: IdParam): Promise<AdminMember> {
    return this.members.get(id);
  }

  @Get('submissions')
  submissions(
    @Param() { id }: IdParam,
    @Query() query: PageQuery,
  ): Promise<Paginated<AdminSubmission>> {
    return this.moderation.listSubmissions(query, id);
  }

  @Get('qa')
  qaPosts(
    @Param() { id }: IdParam,
    @Query() query: PageQuery,
  ): Promise<Paginated<AdminQaPost>> {
    return this.qa.list(query, id);
  }
}
