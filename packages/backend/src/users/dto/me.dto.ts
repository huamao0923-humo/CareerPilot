import { applyDecorators } from '@nestjs/common';
import type { LoginProvider } from '@careerpilot/shared';
import {
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
} from 'class-validator';
import { LOGIN_PROVIDERS } from '../../common/enums';
import { IsText } from '../../common/text';

export function IsNickname(): PropertyDecorator {
  return applyDecorators(
    IsText(2, 20, { message: '暱稱長度需為 2 到 20 字' }),
    Matches(/^\P{Cc}*$/u, { message: '暱稱不可包含換行或控制字元' }),
  );
}

export class UpdateMeDto {
  @IsNickname()
  nickname: string;
}

export class DeleteMeDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty({ message: '請輸入密碼' })
  password?: string;
}

export class LoginProviderParam {
  @IsIn(LOGIN_PROVIDERS)
  provider: LoginProvider;
}
