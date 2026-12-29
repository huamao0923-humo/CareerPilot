import type { Role } from '@careerpilot/shared';
import {
  Check,
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { ROLES, isOneOf } from '../common/enums';

@Entity('users')
@Check('CHK_users_email_lowercase', `"email" = lower("email")`)
@Check('CHK_users_role', isOneOf('role', ROLES))
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 254, unique: true })
  email: string;

  /** bcrypt 雜湊；只用第三方登入的帳號為 null */
  @Column({ type: 'varchar', length: 60, nullable: true, select: false })
  password: string | null;

  @Column({ type: 'varchar', length: 20 })
  nickname: string;

  @Column({ type: 'varchar', length: 20, default: 'USER' })
  role: Role;

  @Column({ type: 'timestamptz', nullable: true })
  accessUntil: Date | null;

  /** 改密碼時加一，讓先前簽發的 JWT 失效 */
  @Column({ type: 'int', default: 0 })
  tokenVersion: number;

  /** 含已刪除的投稿，刪除重投才不會讓審核員看不出來 */
  @Column({ type: 'int', default: 0 })
  submissionCount: number;

  /** 送過的提問與回答，含已刪除的 */
  @Column({ type: 'int', default: 0 })
  qaPostCount: number;

  @Column({
    type: 'char',
    length: 64,
    nullable: true,
    unique: true,
    select: false,
  })
  resetTokenHash: string | null;

  @Column({ type: 'timestamptz', nullable: true, select: false })
  resetTokenExpiresAt: Date | null;

  /** 未驗證的帳號仍可使用所有功能，只是進度回報不計入統計，面試心得也不算進作者人數門檻 */
  @Column({ type: 'timestamptz', nullable: true })
  emailVerifiedAt: Date | null;

  @Column({
    type: 'char',
    length: 64,
    nullable: true,
    unique: true,
    select: false,
  })
  verifyTokenHash: string | null;

  @Column({ type: 'timestamptz', nullable: true, select: false })
  verifyTokenExpiresAt: Date | null;

  /** 停用後不能登入，已登入的也立即失效；內容不受影響 */
  @Column({ type: 'timestamptz', nullable: true })
  suspendedAt: Date | null;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;
}
