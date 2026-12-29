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
import { User } from '../users/user.entity';

/** 一段工作經歷，只給本人看。公司只存名稱：不公開也不計入統計，不需要對應公司清單。 */
@Entity('user_experiences')
@Index(['userId'])
@Check(
  'CHK_user_experiences_months',
  `"startMonth" ~ '^[0-9]{4}-(0[1-9]|1[0-2])$' AND "endMonth" ~ '^[0-9]{4}-(0[1-9]|1[0-2])$' AND "endMonth" >= "startMonth"`,
)
export class UserExperience {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'int' })
  userId: number;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user?: User;

  @Column({ type: 'varchar', length: 200 })
  companyName: string;

  @Column({ type: 'varchar', length: 50 })
  jobTitle: string;

  /** YYYY-MM */
  @Column({ type: 'char', length: 7 })
  startMonth: string;

  /** YYYY-MM；null 表示還在職 */
  @Column({ type: 'char', length: 7, nullable: true })
  endMonth: string | null;

  @Column({ type: 'varchar', length: 1000, nullable: true })
  description: string | null;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;
}
