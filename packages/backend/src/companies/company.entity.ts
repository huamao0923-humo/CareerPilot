import type {
  CompanyEditableField,
  CompanySize,
  CompanySizeBand,
  Market,
} from '@careerpilot/shared';
import {
  Check,
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import {
  COMPANY_SIZE_BANDS,
  COMPANY_SIZE_BASES,
  MARKETS,
  isOneOf,
} from '../common/enums';
import { User } from '../users/user.entity';

@Entity('companies')
@Index(['status', 'industry'])
@Check('CHK_companies_market', isOneOf('market', MARKETS))
@Check('CHK_companies_status', isOneOf('status', ['ACTIVE', 'PENDING']))
@Check('CHK_companies_capital', `"capital" >= 0`)
@Check('CHK_companies_sizeBand', isOneOf('sizeBand', COMPANY_SIZE_BANDS))
@Check('CHK_companies_sizeBasis', isOneOf('sizeBasis', COMPANY_SIZE_BASES))
@Check(
  'CHK_companies_size',
  `("sizeBand" IS NULL) = ("sizeBasis" IS NULL) AND ("sizeBand" IS NULL) = ("sizeAsOf" IS NULL)`,
)
export class Company {
  @PrimaryGeneratedColumn()
  id: number;

  @Index()
  @Column({ type: 'varchar', length: 200 })
  name: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  shortName: string | null;

  @Column({ type: 'char', length: 8, nullable: true, unique: true })
  taxId: string | null;

  @Column({ type: 'varchar', length: 10, nullable: true, unique: true })
  stockCode: string | null;

  @Column({ type: 'varchar', length: 10, nullable: true })
  market: Market | null;

  @Column({ type: 'varchar', length: 50, nullable: true })
  industry: string | null;

  /** 實收資本額（元）；bigint 由 pg 以字串傳回 */
  @Column({
    type: 'bigint',
    nullable: true,
    transformer: {
      to: (value: number | null) => value,
      from: (value: string | null) => (value === null ? null : Number(value)),
    },
  })
  capital: number | null;

  /** 員工人數級距與依據，由 import:registry 寫入；三欄同時有值或同時為 null */
  @Column({ type: 'varchar', length: 10, nullable: true })
  sizeBand: CompanySizeBand | null;

  @Column({ type: 'varchar', length: 10, nullable: true })
  sizeBasis: CompanySize['basis'] | null;

  @Column({ type: 'varchar', length: 7, nullable: true })
  sizeAsOf: string | null;

  @Column({ type: 'varchar', length: 300, nullable: true })
  address: string | null;

  @Column({ type: 'varchar', length: 300, nullable: true })
  websiteUrl: string | null;

  /** 管理員在後台改過的欄位，匯入時保留 */
  @Column({ type: 'text', array: true, default: '{}' })
  editedFields: CompanyEditableField[];

  /** 使用者新增的公司為 PENDING，首次通過其投稿時轉 ACTIVE */
  @Column({ type: 'varchar', length: 10, default: 'PENDING' })
  status: 'ACTIVE' | 'PENDING';

  @Index()
  @Column({ type: 'int', nullable: true })
  createdByUserId: number | null;

  @ManyToOne(() => User, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'createdByUserId' })
  createdBy?: User | null;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;
}
