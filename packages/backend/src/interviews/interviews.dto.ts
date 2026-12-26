import type { InterviewResult } from '@careerpilot/shared';
import { Type } from 'class-transformer';
import {
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { INTERVIEW_RESULTS } from '../common/enums';
import { PageQuery } from '../common/query.dto';
import { Trim } from '../common/trim';

export class InterviewListQuery extends PageQuery {
  @IsOptional()
  @Trim()
  @IsString()
  @MaxLength(50)
  q?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(2_147_483_647)
  companyId?: number;

  /** 職務 slug */
  @IsOptional()
  @IsString()
  @Matches(/^[a-z0-9-]+$/)
  role?: string;

  @IsOptional()
  @IsIn(INTERVIEW_RESULTS)
  result?: InterviewResult;
}
