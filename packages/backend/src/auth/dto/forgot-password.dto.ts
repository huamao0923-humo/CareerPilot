import { IsEmail } from 'class-validator';

export class ForgotPasswordDto {
  @IsEmail({}, { message: '請輸入有效的 Email' })
  email: string;
}
