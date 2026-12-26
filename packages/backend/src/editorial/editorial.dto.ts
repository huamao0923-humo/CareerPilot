import type {
  EditorialAction,
  EditorialContent,
  EditorialStatus,
} from '@careerpilot/shared';
import { IsIn, IsOptional, IsString, MaxLength } from 'class-validator';
import {
  EDITORIAL_ACTIONS,
  EDITORIAL_KINDS,
  EDITORIAL_STATUSES,
} from '../common/enums';
import { PageQuery } from '../common/query.dto';
import { IsText } from '../common/text';

export class AdminEditorialQuery extends PageQuery {
  @IsOptional()
  @IsIn(EDITORIAL_STATUSES)
  status?: EditorialStatus;

  @IsOptional()
  @IsIn(EDITORIAL_KINDS)
  kind?: EditorialContent['kind'];
}

export class EditorialActionDto implements EditorialAction {
  @IsIn(EDITORIAL_ACTIONS)
  action: EditorialAction['action'];

  @IsString()
  @MaxLength(64)
  contentHash: string;

  @IsIn(EDITORIAL_STATUSES)
  status: EditorialStatus;

  /** 是否必填依動作而定，由 AdminEditorialService 檢查 */
  @IsOptional()
  @IsText(0, 500, { message: '說明最多 500 字' })
  note?: string;
}
