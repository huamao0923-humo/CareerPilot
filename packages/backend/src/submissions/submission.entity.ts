import type { SubmissionStatus } from '@careerpilot/shared';
import {
  Check,
  Column,
  CreateDateColumn,
  Entity,
  Generated,
  Index,
  JoinColumn,
  ManyToOne,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { SUBMISSION_STATUSES, isOneOf } from '../common/enums';
import { Company } from '../companies/company.entity';
import { JobRole } from '../roles/job-role.entity';
import { User } from '../users/user.entity';
import { InterviewReport } from './interview-report.entity';
import { SalaryReport } from './salary-report.entity';

@Entity('submissions')
@Index(['companyId', 'status'])
@Index(['roleId', 'status'])
@Index(['status', 'createdAt'])
@Index(['status', 'publishedAt'])
@Check('CHK_submissions_status', isOneOf('status', SUBMISSION_STATUSES))
@Check(
  'CHK_submissions_published_at',
  `"status" <> 'PUBLISHED' OR "publishedAt" IS NOT NULL`,
)
export class Submission {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'uuid', unique: true })
  @Generated('uuid')
  publicId: string;

  @Index()
  @Column({ type: 'int' })
  userId: number;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user?: User;

  @Column({ type: 'int' })
  companyId: number;

  @ManyToOne(() => Company, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'companyId' })
  company?: Company;

  @Column({ type: 'int' })
  roleId: number;

  @ManyToOne(() => JobRole, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'roleId' })
  role?: JobRole;

  @Column({ type: 'varchar', length: 50 })
  jobTitle: string;

  @Column({ type: 'varchar', length: 20, nullable: true })
  city: string | null;

  @Column({ type: 'varchar', length: 20, default: 'PENDING' })
  status: SubmissionStatus;

  @Column({ type: 'boolean', default: false })
  disputed: boolean;

  @Column({ type: 'timestamptz', nullable: true })
  confirmationRequestedAt: Date | null;

  @Column({ type: 'timestamptz', nullable: true })
  authorConfirmedAt: Date | null;

  /** 已發放解鎖天數的時間；每篇只給一次 */
  @Column({ type: 'timestamptz', nullable: true })
  accessGrantedAt: Date | null;

  @Column({ type: 'varchar', length: 500, nullable: true })
  moderationNote: string | null;

  @Column({ type: 'timestamptz', nullable: true })
  publishedAt: Date | null;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;

  @OneToOne(() => InterviewReport, (report) => report.submission)
  interview?: InterviewReport | null;

  @OneToOne(() => SalaryReport, (report) => report.submission)
  salary?: SalaryReport | null;
}
