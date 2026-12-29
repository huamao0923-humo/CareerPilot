import type {
  JobStatus,
  SaveExperience,
  SaveProfile,
} from '@careerpilot/shared';
import { applyDecorators } from '@nestjs/common';
import {
  IsIn,
  IsInt,
  IsOptional,
  Matches,
  Max,
  Min,
  ValidateIf,
} from 'class-validator';
import { JOB_STATUSES } from '../common/enums';
import { IsNotInFuture } from '../common/not-in-future';
import { IsText } from '../common/text';
import { IsNickname } from '../users/dto/me.dto';

const YEARS_MESSAGE = '年資需為 0 到 60 的整數';

export class SaveProfileDto implements SaveProfile {
  @IsNickname()
  nickname: string;

  @IsOptional()
  @IsIn(JOB_STATUSES, { message: '目前狀態的選項不正確' })
  jobStatus?: JobStatus | null;

  @IsOptional()
  @Matches(/^[a-z0-9-]+$/, { message: '找不到這個職稱' })
  roleSlug?: string | null;

  @IsOptional()
  @IsInt({ message: YEARS_MESSAGE })
  @Min(0, { message: YEARS_MESSAGE })
  @Max(60, { message: YEARS_MESSAGE })
  yearsExperience?: number | null;

  @IsOptional()
  @IsText(0, 20, { message: '所在地最多 20 字' })
  city?: string | null;
}

const IsWorkMonth = (name: string) =>
  applyDecorators(
    Matches(/^(19[5-9]\d|20\d{2})-(0[1-9]|1[0-2])$/, {
      message: `${name}格式需為 YYYY-MM`,
    }),
    IsNotInFuture(`${name}不能晚於這個月`),
  );

/** 離職不早於到職，由 ProfileService 檢查 */
export class SaveExperienceDto implements SaveExperience {
  @IsText(2, 200, { message: '公司名稱需為 2 到 200 字' })
  companyName: string;

  @IsText(1, 50, { message: '職務需為 1 到 50 字' })
  jobTitle: string;

  @IsWorkMonth('到職月份')
  startMonth: string;

  /** 必須明確傳 null 才算在職，漏傳會被擋下 */
  @ValidateIf((input: SaveExperienceDto) => input.endMonth !== null)
  @IsWorkMonth('離職月份')
  endMonth: string | null;

  @IsOptional()
  @IsText(0, 1000, { message: '工作內容最多 1000 字' })
  description?: string | null;
}
