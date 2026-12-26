import type { Paginated } from '@careerpilot/shared';
import { Type } from 'class-transformer';
import { IsInt, Max, Min } from 'class-validator';

export class PageQuery {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(10_000)
  page: number = 1;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(50)
  limit: number = 20;
}

/** 路徑上的 :id；上限為 PostgreSQL integer，超過時回 400 而不是資料庫錯誤 */
export class IdParam {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(2_147_483_647)
  id: number;
}

export function paginate<T>(
  data: T[],
  total: number,
  { page, limit }: PageQuery,
): Paginated<T> {
  return {
    data,
    meta: {
      total,
      page,
      limit,
      lastPage: Math.max(1, Math.ceil(total / limit)),
    },
  };
}
