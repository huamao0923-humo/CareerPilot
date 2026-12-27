import type { LoginInput, SignupInput } from '@careerpilot/shared';
import { Transform } from 'class-transformer';
import { IsEmail, IsNotEmpty, IsString, MaxLength } from 'class-validator';
import { IsNickname } from '../../users/dto/me.dto';
import { IsNewPassword } from '../password';

export class EmailDto {
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  )
  @IsEmail({}, { message: '請輸入有效的 Email' })
  email: string;
}

export class SignupDto extends EmailDto implements SignupInput {
  @IsNewPassword()
  password: string;

  @IsNickname()
  nickname: string;
}

export class LoginDto extends EmailDto implements LoginInput {
  // 不檢查新密碼規則：規則不符一律當成密碼錯誤
  @IsString()
  @IsNotEmpty({ message: '請輸入密碼' })
  @MaxLength(200, { message: '密碼過長' })
  password: string;
}

export class ForgotPasswordDto extends EmailDto {}

export class VerifyEmailDto {
  @IsString()
  @IsNotEmpty({ message: '驗證連結無效或已過期' })
  @MaxLength(200, { message: '驗證連結無效或已過期' })
  token: string;
}

export class ResetPasswordDto {
  @IsString()
  @IsNotEmpty({ message: '重設連結無效或已過期' })
  @MaxLength(200, { message: '重設連結無效或已過期' })
  token: string;

  @IsNewPassword()
  password: string;
}
