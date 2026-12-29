import { ValidateBy } from 'class-validator';
import { currentTaipeiMonth } from './taipei-time';

/** 字串為 YYYY-MM，數字為西元年；每次驗證時才取得目前月份 */
export function IsNotInFuture(message: string): PropertyDecorator {
  return ValidateBy(
    {
      name: 'isNotInFuture',
      validator: {
        validate: (value: unknown) => {
          const month = currentTaipeiMonth();
          return typeof value === 'number'
            ? value <= Number(month.slice(0, 4))
            : typeof value === 'string' && value <= month;
        },
      },
    },
    { message },
  );
}
