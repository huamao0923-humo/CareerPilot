import {
  IsIn,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
} from 'class-validator';
import { PageQuery } from '../common/query.dto';
import { Trim } from '../common/trim';
import { CITIES } from './cities';

export class JobMapQuery {
  @IsOptional()
  @IsIn(CITIES)
  city?: string;

  @IsOptional()
  @Matches(/^\d{2}$/)
  category?: string;

  @IsOptional()
  @Trim()
  @IsString()
  @MaxLength(50)
  q?: string;
}

export class JobListQuery extends PageQuery {
  @IsOptional()
  @IsIn(CITIES)
  city?: string;

  @IsOptional()
  @Matches(/^\d{2}$/)
  category?: string;

  @IsOptional()
  @Trim()
  @IsString()
  @MaxLength(50)
  q?: string;

  @IsOptional()
  @Trim()
  @IsString()
  @MaxLength(10)
  district?: string;
}
