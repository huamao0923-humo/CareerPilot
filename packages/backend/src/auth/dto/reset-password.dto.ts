import { IsString, MinLength } from 'class-validator';

export class ResetPasswordDto {
  @IsString()
  @MinLength(1, { message: 'Token 不可為空' })
  token: string;

  @IsString()
  @MinLength(6, { message: '密碼至少需要 6 個字元' })
  newPass: string;
}
