import { IsEmail, IsOptional, IsString, MinLength } from 'class-validator';

export class SignupDto {
  @IsEmail({}, { message: '請輸入有效的 Email' })
  email: string;

  @IsString()
  @MinLength(6, { message: '密碼至少需要 6 個字元' })
  password: string;

  @IsString()
  @MinLength(1, { message: '暱稱不可為空' })
  nickname: string;

  @IsOptional()
  @IsString()
  jobTitle?: string;
}
