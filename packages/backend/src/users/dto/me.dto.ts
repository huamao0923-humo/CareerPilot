import { applyDecorators } from '@nestjs/common';
import { IsNotEmpty, IsString, Matches } from 'class-validator';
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
  @IsString()
  @IsNotEmpty({ message: '請輸入密碼' })
  password: string;
}
