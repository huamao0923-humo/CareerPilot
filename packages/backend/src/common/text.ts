import { applyDecorators } from '@nestjs/common';
import { ValidateBy, type ValidationOptions } from 'class-validator';
import { Trim } from './trim';

/**
 * 去除首尾空白後檢查字數。以字元計算，與 PostgreSQL 的 char_length 一致；
 * class-validator 的 Length 會略過變體選擇符，讓過長的內容到資料庫才變成 500。
 */
export function IsText(
  min: number,
  max: number,
  options: ValidationOptions = {},
): PropertyDecorator {
  return applyDecorators(
    Trim(),
    ValidateBy(
      {
        name: 'isText',
        validator: {
          validate: (value: unknown) => {
            if (typeof value !== 'string') return false;
            const { length } = [...value];
            return length >= min && length <= max;
          },
        },
      },
      options,
    ),
  );
}
