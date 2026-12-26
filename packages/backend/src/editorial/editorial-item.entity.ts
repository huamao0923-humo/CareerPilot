import type { EditorialContent, EditorialStatus } from '@careerpilot/shared';
import {
  Check,
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
  UpdateDateColumn,
} from 'typeorm';
import { EDITORIAL_KINDS, EDITORIAL_STATUSES, isOneOf } from '../common/enums';
import { Company } from '../companies/company.entity';
import { User } from '../users/user.entity';

export const ITEM_KEY_MAX = 500;

@Entity('editorial_items')
@Unique(['kind', 'itemKey'])
@Check('CHK_editorial_items_kind', isOneOf('kind', EDITORIAL_KINDS))
@Check('CHK_editorial_items_status', isOneOf('status', EDITORIAL_STATUSES))
export class EditorialItem {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 20 })
  kind: EditorialContent['kind'];

  /** 同一種內容中不重複的鍵，重新匯入時用來對應 */
  @Column({ type: 'varchar', length: ITEM_KEY_MAX })
  itemKey: string;

  @Index()
  @Column({ type: 'int', nullable: true })
  companyId: number | null;

  @ManyToOne(() => Company, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'companyId' })
  company?: Company | null;

  @Column({ type: 'text', array: true, default: '{}' })
  roleSlugs: string[];

  @Column({ type: 'jsonb' })
  payload: EditorialContent['payload'];

  /** 內容版本：payload、公司與職務任一改變就不同 */
  @Column({ type: 'char', length: 64 })
  contentHash: string;

  @Column({ type: 'varchar', length: 20, default: 'PENDING' })
  status: EditorialStatus;

  @Column({ type: 'timestamptz', nullable: true })
  reviewedAt: Date | null;

  @Column({ type: 'int', nullable: true })
  reviewedByUserId: number | null;

  @ManyToOne(() => User, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'reviewedByUserId' })
  reviewedBy?: User | null;

  @Column({ type: 'varchar', length: 500, nullable: true })
  note: string | null;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;
}
