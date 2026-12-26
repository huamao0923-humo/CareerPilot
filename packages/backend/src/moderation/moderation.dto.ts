import type {
  AdminReport,
  CreateReport,
  ModerationAction,
  ReportReason,
  SubmissionStatus,
} from '@careerpilot/shared';
import { IsEmail, IsIn, IsOptional, IsUUID } from 'class-validator';
import {
  MODERATION_ACTIONS,
  QA_KINDS,
  REPORT_REASONS,
  SUBMISSION_STATUSES,
} from '../common/enums';
import { PageQuery } from '../common/query.dto';
import { IsText } from '../common/text';
import { Trim } from '../common/trim';

export class CreateReportDto implements CreateReport {
  @IsIn(['INTERVIEW', 'SALARY', ...QA_KINDS])
  targetType: CreateReport['targetType'];

  @IsUUID()
  publicId: string;

  @IsIn(REPORT_REASONS, { message: '請選擇檢舉原因' })
  reason: ReportReason;

  @IsText(10, 2000, { message: '說明需為 10 到 2000 字' })
  detail: string;

  @IsOptional()
  @Trim()
  @IsEmail({}, { message: '請輸入有效的 Email' })
  contactEmail?: string;
}

export class AdminSubmissionsQuery extends PageQuery {
  @IsOptional()
  @IsIn(SUBMISSION_STATUSES)
  status?: SubmissionStatus;
}

export class AdminReportsQuery extends PageQuery {
  @IsOptional()
  @IsIn(['OPEN', 'RESOLVED'])
  status?: AdminReport['status'];
}

export class ModerationActionDto implements ModerationAction {
  @IsIn(MODERATION_ACTIONS)
  action: ModerationAction['action'];

  /** 是否必填依動作而定，由 ModerationService 檢查 */
  @IsOptional()
  @IsText(0, 500, { message: '說明最多 500 字' })
  note?: string;
}

export class ResolveReportDto {
  @IsText(1, 500, { message: '處理結果需為 1 到 500 字' })
  resolution: string;
}
