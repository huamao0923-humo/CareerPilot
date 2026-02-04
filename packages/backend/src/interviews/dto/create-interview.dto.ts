// Path: src/interviews/dto/create-interview.dto.ts
import { IsNotEmpty, IsNumber, IsOptional, IsString, IsEnum } from 'class-validator';
import { InterviewStatus } from '../entities/interview.entity';
import { SalaryUnit } from '../../posts/salary.enum';

export class CreateInterviewDto {
  @IsNotEmpty()
  @IsNumber()
  companyId: number;

  @IsNotEmpty()
  @IsString()
  jobTitle: string;

  @IsNotEmpty()
  @IsString()
  city: string;

  @IsNotEmpty()
  @IsString()
  interviewDate: string;

  @IsOptional()
  @IsEnum(InterviewStatus)
  interviewStatus?: InterviewStatus;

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
  interviewExperience: string;

  @IsOptional()
  @IsString()
  advice?: string;

  // 評分
  @IsOptional() @IsNumber() environmentRating?: number;
  @IsOptional() @IsNumber() hrRating?: number;
  @IsOptional() @IsNumber() interviewContentRating?: number;
  @IsOptional() @IsNumber() replyEfficiencyRating?: number;
  @IsOptional() @IsNumber() futureDevelopmentRating?: number;
}