import type {
  AdminLogTarget,
  AuthorAction,
  EditCompany,
  MemberAction,
} from '@careerpilot/shared';
import {
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { AUTHOR_ACTIONS, LOG_TARGETS, MEMBER_ACTIONS } from '../common/enums';
import { PageQuery } from '../common/query.dto';
import { IsText } from '../common/text';
import { Trim } from '../common/trim';

const MAX_ID = 2_147_483_647;
const NOTE = { message: '說明最多 500 字' };

class SearchQuery extends PageQuery {
  @IsOptional()
  @Trim()
  @IsString()
  @MaxLength(50)
  q?: string;
}

export class AdminCompaniesQuery extends SearchQuery {
  @IsOptional()
  @IsIn(['ACTIVE', 'PENDING'])
  status?: 'ACTIVE' | 'PENDING';
}

export class EditCompanyDto implements EditCompany {
  @IsOptional()
  @IsText(1, 200, { message: '公司名稱需為 1 到 200 字' })
  name?: string;

  @IsOptional()
  @IsText(0, 100, { message: '簡稱最多 100 字' })
  shortName?: string;

  @IsOptional()
  @IsText(0, 50, { message: '產業最多 50 字' })
  industry?: string;

  @IsOptional()
  @IsText(0, 300, { message: '網址最多 300 字' })
  websiteUrl?: string;
}

export class MergeCompanyDto {
  @IsInt({ message: '請選擇要併入的公司' })
  @Min(1)
  @Max(MAX_ID)
  targetId: number;
}

export class AdminMembersQuery extends SearchQuery {
  @IsOptional()
  @IsIn(['STAFF', 'SUSPENDED'])
  filter?: 'STAFF' | 'SUSPENDED';
}

export class MemberActionDto implements MemberAction {
  @IsIn(MEMBER_ACTIONS)
  action: MemberAction['action'];

  @IsOptional()
  @IsText(0, 500, NOTE)
  note?: string;
}

export class AuthorActionDto implements AuthorAction {
  @IsIn(AUTHOR_ACTIONS)
  action: AuthorAction['action'];

  @IsIn(['SUBMISSION', 'QA'])
  targetType: AuthorAction['targetType'];

  @IsInt()
  @Min(1)
  @Max(MAX_ID)
  id: number;

  @IsOptional()
  @IsText(0, 500, NOTE)
  note?: string;
}

export class AdminLogsQuery extends PageQuery {
  @IsOptional()
  @IsIn(LOG_TARGETS)
  target?: AdminLogTarget;
}
