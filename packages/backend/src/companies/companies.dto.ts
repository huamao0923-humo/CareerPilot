import type { CompanySort, DepartmentCategoryCode } from '@careerpilot/shared';
import { IsIn, IsOptional, IsString, MaxLength } from 'class-validator';
import { PageQuery } from '../common/query.dto';
import { Trim } from '../common/trim';
import { DEPARTMENT_CATEGORIES } from '../editorial/department-categories.data';

export class CompanyListQuery extends PageQuery {
  /** 只列上市櫃公司 */
  @IsOptional()
  @IsIn(['1'])
  listed?: '1';

  @IsOptional()
  @Trim()
  @IsString()
  @MaxLength(50)
  q?: string;

  @IsOptional()
  @Trim()
  @IsString()
  @MaxLength(50)
  industry?: string;

  /** 部門類別代碼 */
  @IsOptional()
  @IsIn(DEPARTMENT_CATEGORIES.map(({ code }) => code))
  dept?: DepartmentCategoryCode;

  @IsIn(['median', 'interviews', 'capital'])
  sort: CompanySort = 'median';
}

export class IndustryQuery {
  @IsOptional()
  @IsIn(['1'])
  listed?: '1';
}

export class CompanySearchQuery {
  @Trim()
  @IsString()
  @MaxLength(50)
  q: string = '';
}
