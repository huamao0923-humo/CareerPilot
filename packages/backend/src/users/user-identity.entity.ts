import type { LoginProvider } from '@careerpilot/shared';
import {
  Check,
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import { isOneOf, LOGIN_PROVIDERS } from '../common/enums';
import { User } from './user.entity';

/** 帳號連結的第三方登入。不存對方提供的姓名、照片與 Email */
@Entity('user_identities')
@Unique(['provider', 'subject'])
@Unique(['userId', 'provider'])
@Check('CHK_user_identities_provider', isOneOf('provider', LOGIN_PROVIDERS))
export class UserIdentity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'int' })
  userId: number;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user?: User;

  @Column({ type: 'varchar', length: 10 })
  provider: LoginProvider;

  /** 對方系統中的使用者識別碼（id_token 的 sub） */
  @Column({ type: 'varchar', length: 255 })
  subject: string;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;
}
