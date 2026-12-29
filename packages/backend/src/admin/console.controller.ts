import type {
  AdminCompany,
  AdminLog,
  AdminMember,
  AdminOverview,
  Paginated,
} from '@careerpilot/shared';
import {
  Body,
  Controller,
  Get,
  HttpCode,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { CurrentUser } from '../auth/current-user.decorator';
import { AdminGuard, JwtAuthGuard, ModeratorGuard } from '../auth/guards';
import { IdParam } from '../common/query.dto';
import { User } from '../users/user.entity';
import {
  AdminCompaniesQuery,
  AdminLogsQuery,
  AdminMembersQuery,
  AuthorActionDto,
  EditCompanyDto,
  MemberActionDto,
  MergeCompanyDto,
} from './admin.dto';
import { AdminCompaniesService } from './admin-companies.service';
import { AdminLogsService } from './admin-logs.service';
import { AdminMembersService } from './admin-members.service';
import { AdminOverviewService } from './admin-overview.service';

@Controller('admin/overview')
@UseGuards(JwtAuthGuard, ModeratorGuard)
export class OverviewController {
  constructor(private readonly overview: AdminOverviewService) {}

  @Get()
  get(): Promise<AdminOverview> {
    return this.overview.get();
  }
}

/** 公司、會員與操作紀錄只開放給管理員以上 */
@Controller('admin')
@UseGuards(JwtAuthGuard, AdminGuard)
export class ConsoleController {
  constructor(
    private readonly companies: AdminCompaniesService,
    private readonly members: AdminMembersService,
    private readonly logs: AdminLogsService,
  ) {}

  @Get('companies')
  listCompanies(
    @Query() query: AdminCompaniesQuery,
  ): Promise<Paginated<AdminCompany>> {
    return this.companies.list(query);
  }

  @Patch('companies/:id')
  editCompany(
    @CurrentUser() user: User,
    @Param() { id }: IdParam,
    @Body() body: EditCompanyDto,
  ): Promise<AdminCompany> {
    return this.companies.edit(user.id, id, body);
  }

  @Post('companies/:id/activate')
  @HttpCode(200)
  activateCompany(
    @CurrentUser() user: User,
    @Param() { id }: IdParam,
  ): Promise<AdminCompany> {
    return this.companies.activate(user.id, id);
  }

  @Post('companies/:id/merge')
  @HttpCode(200)
  mergeCompany(
    @CurrentUser() user: User,
    @Param() { id }: IdParam,
    @Body() { targetId }: MergeCompanyDto,
  ): Promise<AdminCompany> {
    return this.companies.merge(user.id, id, targetId);
  }

  @Get('members')
  listMembers(
    @Query() query: AdminMembersQuery,
  ): Promise<Paginated<AdminMember>> {
    return this.members.list(query);
  }

  @Post('members/:id/actions')
  @HttpCode(200)
  actOnMember(
    @CurrentUser() user: User,
    @Param() { id }: IdParam,
    @Body() body: MemberActionDto,
  ): Promise<AdminMember> {
    return this.members.act(user, id, body);
  }

  @Post('authors/actions')
  @HttpCode(200)
  actOnAuthor(
    @CurrentUser() user: User,
    @Body() body: AuthorActionDto,
  ): Promise<{ suspended: boolean }> {
    return this.members.actOnAuthor(user.id, body);
  }

  @Get('logs')
  listLogs(@Query() query: AdminLogsQuery): Promise<Paginated<AdminLog>> {
    return this.logs.list(query);
  }
}
