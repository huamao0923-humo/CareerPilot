import { Transform } from 'class-transformer';

/** 去除首尾空白與 NUL 字元（PostgreSQL 的 text 無法儲存 NUL，會變成 500）。陣列逐項處理。 */
export function Trim(): PropertyDecorator {
  return Transform(({ value }: { value: unknown }) =>
    Array.isArray(value) ? value.map(trim) : trim(value),
  );
}

function trim(value: unknown): unknown {
  return typeof value === 'string' ? value.replaceAll('\0', '').trim() : value;
}
