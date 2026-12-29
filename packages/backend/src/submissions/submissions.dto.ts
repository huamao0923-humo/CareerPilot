import type {
  CreateSubmission,
  InterviewResult,
  OvertimeLevel,
  SalaryKind,
} from '@careerpilot/shared';
import { applyDecorators } from '@nestjs/common';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsIn,
  IsInt,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
  Matches,
  Max,
  Min,
  ValidateBy,
  ValidateNested,
} from 'class-validator';
import {
  INTERVIEW_RESULTS,
  OVERTIME_LEVELS,
  SALARY_KINDS,
} from '../common/enums';
import { currentTaipeiMonth } from '../common/taipei-time';
import { IsText } from '../common/text';

/** 字串為 YYYY-MM，數字為西元年；每次驗證時才取得目前月份 */
function IsNotInFuture(message: string): PropertyDecorator {
  return ValidateBy(
    {
      name: 'isNotInFuture',
      validator: {
        validate: (value: unknown) => {
          const month = currentTaipeiMonth();
          return typeof value === 'number'
            ? value <= Number(month.slice(0, 4))
            : typeof value === 'string' && value <= month;
        },
      },
    },
    { message },
  );
}

function IsAnnualAmount(name: string): PropertyDecorator {
  const message = `${name}需為 0 到 50,000,000 元的整數`;
  return applyDecorators(
    IsInt({ message }),
    Min(0, { message }),
    Max(50_000_000, { message }),
  );
}

class InterviewDto implements NonNullable<CreateSubmission['interview']> {
  @Matches(/^20\d{2}-(0[1-9]|1[0-2])$/, {
    message: '面試月份格式需為 YYYY-MM',
  })
  @IsNotInFuture('面試月份不能晚於這個月')
  interviewMonth: string;

  @IsIn(INTERVIEW_RESULTS, { message: '請選擇面試結果' })
  result: InterviewResult;

  @IsInt({ message: '難度需為 1 到 5' })
  @Min(1, { message: '難度需為 1 到 5' })
  @Max(5, { message: '難度需為 1 到 5' })
  difficulty: number;

  @IsOptional()
  @IsInt({ message: '面試關數需為 1 到 20' })
  @Min(1, { message: '面試關數需為 1 到 20' })
  @Max(20, { message: '面試關數需為 1 到 20' })
  rounds?: number;

  @IsText(50, 5000, { message: '面試過程需為 50 到 5000 字' })
  process: string;

  @IsOptional()
  @IsArray({ message: '考題格式不正確' })
  @ArrayMaxSize(10, { message: '考題最多 10 題' })
  @IsText(2, 300, { each: true, message: '每題需為 2 到 300 字' })
  questions?: string[];

  @IsOptional()
  @IsText(0, 1000, { message: '建議最多 1000 字' })
  advice?: string;
}

class SalaryDto implements NonNullable<CreateSubmission['salary']> {
  @IsIn(SALARY_KINDS, { message: '請選擇在職薪資或 Offer' })
  kind: SalaryKind;

  @IsInt({ message: '請填寫薪資年度' })
  @Min(2000, { message: '薪資年度不可早於 2000 年' })
  @IsNotInFuture('薪資年度不能晚於今年')
  year: number;

  @IsInt({ message: '月底薪需為整數' })
  @Min(10_000, { message: '月底薪需為 10,000 到 2,000,000 元' })
  @Max(2_000_000, { message: '月底薪需為 10,000 到 2,000,000 元' })
  baseMonthly: number;

  @IsNumber({ maxDecimalPlaces: 1 }, { message: '保障年終月數最多一位小數' })
  @Min(0, { message: '保障年終月數需為 0 到 24' })
  @Max(24, { message: '保障年終月數需為 0 到 24' })
  guaranteedBonusMonths: number;

  @IsAnnualAmount('三節獎金')
  holidayBonusAnnual: number;

  @IsAnnualAmount('變動獎金')
  variableBonusAnnual: number;

  @IsAnnualAmount('股票')
  stockAnnual: number;

  @IsInt({ message: '年資需為 0 到 60 的整數' })
  @Min(0, { message: '年資需為 0 到 60 的整數' })
  @Max(60, { message: '年資需為 0 到 60 的整數' })
  yearsExperience: number;

  @IsOptional()
  @IsIn(OVERTIME_LEVELS, { message: '加班頻率不正確' })
  overtime?: OvertimeLevel;
}

export class CreateSubmissionDto implements CreateSubmission {
  @IsOptional()
  @IsInt({ message: '找不到這家公司' })
  @Min(1, { message: '找不到這家公司' })
  @Max(2_147_483_647, { message: '找不到這家公司' })
  companyId?: number;

  @IsOptional()
  @IsText(2, 200, { message: '公司名稱需為 2 到 200 字' })
  newCompanyName?: string;

  @IsString({ message: '請選擇職稱' })
  @Matches(/^[a-z0-9-]+$/, { message: '請選擇職稱' })
  roleSlug: string;

  @IsText(1, 50, { message: '職務需為 1 到 50 字' })
  jobTitle: string;

  @IsOptional()
  @IsText(0, 20, { message: '城市最多 20 字' })
  city?: string;

  @IsOptional()
  @IsObject({ message: '面試內容格式不正確' })
  @ValidateNested()
  @Type(() => InterviewDto)
  interview?: InterviewDto;

  @IsOptional()
  @IsObject({ message: '薪資內容格式不正確' })
  @ValidateNested()
  @Type(() => SalaryDto)
  salary?: SalaryDto;
}
