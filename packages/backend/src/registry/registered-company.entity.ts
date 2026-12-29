import { Column, Entity, Index, PrimaryColumn } from 'typeorm';

/** 財政部稅籍登記的全部公司，由 import:register 寫入。只用來挑選正式名稱，不公開成公司頁 */
@Entity('registered_companies')
// 開頭比對用的索引，TypeORM 無法描述，由 migration 建立
@Index('IDX_registered_companies_search', { synchronize: false })
export class RegisteredCompany {
  @PrimaryColumn({ type: 'char', length: 8 })
  taxId: string;

  @Column({ type: 'varchar', length: 200 })
  name: string;

  /** registerKey(name)；搜尋只比對開頭 */
  @Column({ type: 'varchar', length: 200 })
  searchKey: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  industry: string | null;

  @Column({ type: 'bigint', nullable: true })
  capital: string | null;
}
