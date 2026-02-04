// Path: src/companies/dto/create-company.dto.ts
import { IsString, IsOptional, IsNumber, MinLength } from 'class-validator';

export class CreateCompanyDto {
  @IsString()
  @MinLength(1)
  name: string;

  @IsString()
  @IsOptional()
  taxId?: string;

  @IsString()
  @IsOptional()
  industry?: string;

  @IsNumber()
  @IsOptional()
  capital?: number;

  @IsString()
  @IsOptional()
  address?: string;

  @IsString()
  @IsOptional()
  websiteUrl?: string;

  @IsNumber()
  @IsOptional()
  createdById?: number;
}