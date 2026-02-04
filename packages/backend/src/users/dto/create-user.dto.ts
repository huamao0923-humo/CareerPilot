// src/users/dto/create-user.dto.ts
import { IsEmail, IsNotEmpty, IsString, IsOptional, IsNumber, MinLength } from 'class-validator';

export class CreateUserDto {
  @IsEmail({}, { message: '信箱格式不正確' })
  @IsNotEmpty({ message: '信箱不能為空' })
  email: string;

  @IsString()
  @IsNotEmpty({ message: '密碼不能為空' })
  @MinLength(6, { message: '密碼長度至少需要 6 碼' }) 
  password: string;

  @IsString()
  @IsNotEmpty({ message: '暱稱不能為空' })
  nickname: string;

  @IsOptional()
  @IsString()
  jobTitle?: string;

  @IsOptional()
  @IsNumber()
  yearsOfExperience?: number;

  @IsOptional()
  @IsNumber()
  currentJobTenure?: number;
}