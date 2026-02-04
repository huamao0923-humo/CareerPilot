// Path: src/work-shares/dto/create-work-share.dto.ts
import { IsNotEmpty, IsNumber, IsOptional, IsString, IsEnum } from 'class-validator';
import { SalaryUnit } from '../../posts/salary.enum';

export class CreateWorkShareDto {
  @IsNotEmpty()
  @IsNumber()
  companyId: number;

  @IsNotEmpty()
  @IsString()
  jobTitle: string;

  @IsNotEmpty()
  @IsString()
  department: string;

  @IsNotEmpty()
  @IsString()
  departmentSize: string;

  @IsNotEmpty()
  @IsString()
  city: string;

  @IsNotEmpty()
  @IsString()
  startDate: string;

  @IsOptional()
  @IsNumber()
  workYearsAtCompany?: number;

  @IsOptional()
  @IsNumber()
  totalWorkYears?: number;

  @IsNotEmpty()
  @IsNumber()
  salary: number;

  @IsOptional()
  @IsEnum(SalaryUnit)
  salaryUnit?: SalaryUnit;

  @IsOptional()
  @IsNumber()
  bonusAmount?: number;

  @IsOptional()
  @IsNumber()
  yearEndBonusAmount?: number;

  @IsOptional()
  salaryStructure?: any;

  @IsNotEmpty()
  @IsString()
  workContent: string;

  @IsOptional()
  @IsString()
  advice?: string;

  // --- 評分欄位 (職場專用) ---
  @IsOptional() @IsNumber() environmentRating?: number;
  @IsOptional() @IsNumber() workloadRating?: number;
  @IsOptional() @IsNumber() overtimeRating?: number;
  @IsOptional() @IsNumber() teamAtmosphereRating?: number;
  @IsOptional() @IsNumber() managerStyleRating?: number;
  @IsOptional() @IsNumber() futureDevelopmentRating?: number;
}