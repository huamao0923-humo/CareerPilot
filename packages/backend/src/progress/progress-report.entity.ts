import type {
  ProgressOutcome,
  ProgressStage,
  SalaryTiming,
  WaitBand,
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
  PROGRESS_OUTCOMES,
  PROGRESS_REVIEW_STATUSES,
  PROGRESS_STAGES,
  type ProgressReviewStatus,
  SALARY_TIMINGS,
  WAIT_BANDS,
  isOneOf,
} from '../common/enums';
import { Company } from '../companies/company.entity';
import { JobRole } from '../roles/job-role.entity';
import { User } from '../users/user.entity';

/** 一位使用者在一家公司、一個職務、一關的結果。單筆永遠不公開，只公開統計。 */
@Entity('progress_reports')
@Index(['companyId', 'reviewStatus'])
@Check('CHK_progress_reports_stage', isOneOf('stage', PROGRESS_STAGES))
@Check('CHK_progress_reports_outcome', isOneOf('outcome', PROGRESS_OUTCOMES))
@Check('CHK_progress_reports_month', `"month" ~ '^[0-9]{4}-(0[1-9]|1[0-2])$'`)
@Check(
  'CHK_progress_reports_waiting_since',
  `("outcome" = 'WAITING') = ("waitingSince" IS NOT NULL)`,
)
@Check('CHK_progress_reports_wait_band', isOneOf('waitBand', WAIT_BANDS))
@Check(
  'CHK_progress_reports_wait_band_required',
  `("outcome" IN ('ADVANCED', 'OFFER', 'REJECTED')) = ("waitBand" IS NOT NULL)`,
)
@Check(
  'CHK_progress_reports_salary_timing',
  isOneOf('salaryTiming', SALARY_TIMINGS),
)
@Check(
  'CHK_progress_reports_review_status',
  isOneOf('reviewStatus', PROGRESS_REVIEW_STATUSES),
)
export class ProgressReport {
  @PrimaryGeneratedColumn()
  id: number;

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

  @Column({ type: 'varchar', length: 20 })
  stage: ProgressStage;

  @Column({ type: 'varchar', length: 20 })
  outcome: ProgressOutcome;

  /** 這一關的月份 YYYY-MM；WAITING 由 waitingSince 取得 */
  @Column({ type: 'char', length: 7 })
  month: string;

  /** YYYY-MM-DD，只在 WAITING 時有值 */
  @Column({ type: 'date', nullable: true })
  waitingSince: string | null;

  /** NO_REPLY 沒有值，統計時視為 OVER_30 */
  @Column({ type: 'varchar', length: 20, nullable: true })
  waitBand: WaitBand | null;

  @Column({ type: 'varchar', length: 20, nullable: true })
  salaryTiming: SalaryTiming | null;

  /** 本人同意匿名計入統計；沒有同意的，審核員也看不到 */
  @Column({ type: 'boolean', default: false })
  shareInStats: boolean;

  @Column({ type: 'varchar', length: 20, default: 'PENDING' })
  reviewStatus: ProgressReviewStatus;

  /** 計入統計的欄位每改一次加一，審核員只能處理看過的版本 */
  @Column({ type: 'int', default: 1 })
  version: number;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;
}
