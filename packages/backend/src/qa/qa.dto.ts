import type {
  CreateAnswer,
  CreateQuestion,
  QaAction,
  QaKind,
  SubmissionStatus,
  YearsBand,
} from '@careerpilot/shared';
import { applyDecorators } from '@nestjs/common';
import {
  IsBoolean,
  IsIn,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  MaxLength,
  ValidateBy,
} from 'class-validator';
import {
  QA_ACTIONS,
  QA_KINDS,
  SUBMISSION_STATUSES,
  YEARS_BANDS,
} from '../common/enums';
import { PageQuery } from '../common/query.dto';
import { IsText } from '../common/text';
import { hasUrl } from './has-url';

function IsQaBody(min: number, max: number, name: string): PropertyDecorator {
  return applyDecorators(
    IsText(min, max, { message: `${name}需為 ${min} 到 ${max} 字` }),
    ValidateBy(
      {
        name: 'hasNoUrl',
        validator: {
          validate: (value: unknown) =>
            typeof value !== 'string' || !hasUrl(value),
        },
      },
      { message: `${name}不可包含網址或 Email，請刪除後再送出` },
    ),
  );
}

export class CreateQuestionDto implements CreateQuestion {
  @IsQaBody(5, 100, '提問')
  @Matches(/^\P{Cc}*$/u, { message: '提問不可換行' })
  body: string;
}

/** questionId 與 practiceQuestion 擇一，由 QaService 檢查 */
export class CreateAnswerDto implements CreateAnswer {
  @IsOptional()
  @IsUUID(undefined, { message: '找不到這則提問' })
  questionId?: string;

  /** 以全文比對，所以不去除空白；NUL 字元 PostgreSQL 無法接受 */
  @IsOptional()
  @IsString({ message: '找不到這一題' })
  @MaxLength(1000, { message: '找不到這一題' })
  @Matches(/^[^\0]+$/, { message: '找不到這一題' })
  practiceQuestion?: string;

  @IsQaBody(10, 300, '回答')
  body: string;

  @IsBoolean({ message: '請選擇是否擔任過這個職稱' })
  workedInRole: boolean;

  @IsOptional()
  @IsIn(YEARS_BANDS, { message: '年資選項不正確' })
  yearsBand?: YearsBand;
}

export class AdminQaQuery extends PageQuery {
  @IsOptional()
  @IsIn(SUBMISSION_STATUSES)
  status?: SubmissionStatus;

  @IsOptional()
  @IsIn(QA_KINDS)
  kind?: QaKind;
}

export class QaActionDto implements QaAction {
  @IsIn(QA_ACTIONS)
  action: QaAction['action'];

  /** 是否必填依動作而定，由 AdminQaService 檢查 */
  @IsOptional()
  @IsText(0, 500, { message: '說明最多 500 字' })
  note?: string;
}
