import type {
  ProgressOutcome,
  ProgressReview,
  ProgressStage,
  SalaryTiming,
  SaveProgress,
  WaitBand,
} from '@careerpilot/shared';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  ArrayUnique,
  IsArray,
  IsBoolean,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Matches,
  Max,
  Min,
  ValidateBy,
  ValidateNested,
} from 'class-validator';
import {
  PROGRESS_ACTIONS,
  PROGRESS_OUTCOMES,
  PROGRESS_REVIEW_STATUSES,
  PROGRESS_STAGES,
  type ProgressReviewStatus,
  SALARY_TIMINGS,
  WAIT_BANDS,
} from '../common/enums';
import { IdParam, PageQuery } from '../common/query.dto';
import { IsText } from '../common/text';

/** 實際存在的日期 YYYY-MM-DD */
function IsDay(): PropertyDecorator {
  return ValidateBy(
    {
      name: 'isDay',
      validator: {
        validate: (value: unknown) => {
          if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
            return false;
          }
          const date = new Date(`${value}T00:00:00Z`);
          return (
            // 轉回來比對，擋掉 2026-02-30 這種日期
            !Number.isNaN(date.getTime()) &&
            date.toISOString().startsWith(value)
          );
        },
      },
    },
    { message: '等待的起算日不正確' },
  );
}

/** 欄位是否必填依 outcome 而定，日期範圍要對照原本的紀錄，都由 ProgressService 檢查 */
export class SaveProgressDto implements SaveProgress {
  @IsOptional()
  @IsInt({ message: '請選擇公司' })
  @Min(1, { message: '找不到這家公司' })
  @Max(2_147_483_647, { message: '找不到這家公司' })
  companyId?: number;

  @IsOptional()
  @IsText(2, 200, { message: '公司名稱需為 2 到 200 字' })
  newCompanyName?: string;

  @IsString({ message: '請選擇職務' })
  @Matches(/^[a-z0-9-]+$/, { message: '請選擇職務' })
  roleSlug: string;

  @IsIn(PROGRESS_STAGES, { message: '請選擇是哪一關' })
  stage: ProgressStage;

  @IsIn(PROGRESS_OUTCOMES, { message: '請選擇結果' })
  outcome: ProgressOutcome;

  @IsOptional()
  @IsDay()
  waitingSince?: string;

  @IsOptional()
  @Matches(/^\d{4}-(0[1-9]|1[0-2])$/, { message: '月份不正確' })
  month?: string;

  @IsOptional()
  @IsIn(WAIT_BANDS, { message: '等待時間的選項不正確' })
  waitBand?: WaitBand;

  @IsOptional()
  @IsIn(SALARY_TIMINGS, { message: '說明薪資的時間點選項不正確' })
  salaryTiming?: SalaryTiming;

  @IsBoolean({ message: '請選擇是否同意匿名計入統計' })
  shareInStats: boolean;
}

export class AdminProgressQuery extends PageQuery {
  @IsOptional()
  @IsIn(PROGRESS_REVIEW_STATUSES)
  status: ProgressReviewStatus = 'PENDING';
}

class ProgressReviewItem extends IdParam {
  @IsInt()
  @Min(1)
  @Max(2_147_483_647)
  version: number;
}

export class ProgressReviewDto implements ProgressReview {
  @IsIn(PROGRESS_ACTIONS)
  action: ProgressReview['action'];

  @IsArray()
  @ArrayMinSize(1, { message: '請至少選擇一筆' })
  @ArrayMaxSize(100, { message: '一次最多處理 100 筆' })
  @ArrayUnique((item: ProgressReviewItem | null) => item?.id, {
    message: '同一筆不能重複',
  })
  @ValidateNested({ each: true })
  @Type(() => ProgressReviewItem)
  items: ProgressReviewItem[];
}
