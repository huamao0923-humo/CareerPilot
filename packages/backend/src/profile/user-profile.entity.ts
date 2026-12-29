import type { JobStatus } from '@careerpilot/shared';
import {
  Check,
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToOne,
  PrimaryColumn,
  UpdateDateColumn,
} from 'typeorm';
import { JOB_STATUSES, isOneOf } from '../common/enums';
import { JobRole } from '../roles/job-role.entity';
import { User } from '../users/user.entity';

/** 個人身分，只給本人看。和 users 分開，後台查會員時不會一併讀出來。 */
@Entity('user_profiles')
@Check('CHK_user_profiles_job_status', isOneOf('jobStatus', JOB_STATUSES))
@Check('CHK_user_profiles_experience', `"yearsExperience" BETWEEN 0 AND 60`)
export class UserProfile {
  @PrimaryColumn({ type: 'int' })
  userId: number;

  @OneToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user?: User;

  /** 以下各欄沒有填時為 null */
  @Column({ type: 'varchar', length: 10, nullable: true })
  jobStatus: JobStatus | null;

  @Column({ type: 'int', nullable: true })
  roleId: number | null;

  @ManyToOne(() => JobRole, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'roleId' })
  role?: JobRole | null;

  @Column({ type: 'smallint', nullable: true })
  yearsExperience: number | null;

  @Column({ type: 'varchar', length: 20, nullable: true })
  city: string | null;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;
}
