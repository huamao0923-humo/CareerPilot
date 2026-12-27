import type {
  WorkplaceAnswer,
  WorkplaceEmployment,
  WorkplaceQuestion,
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
  Unique,
  UpdateDateColumn,
} from 'typeorm';
import {
  PROGRESS_REVIEW_STATUSES,
  type ProgressReviewStatus,
  WORKPLACE_ANSWERS,
  WORKPLACE_EMPLOYMENTS,
  WORKPLACE_QUESTIONS,
  isOneOf,
} from '../common/enums';
import { Company } from '../companies/company.entity';
import { User } from '../users/user.entity';

const answerColumn = { type: 'varchar', length: 10, nullable: true } as const;

/** 一位使用者對一家公司的工作體驗。單筆永遠不公開，只公開各題統計。 */
@Entity('workplace_reports')
@Unique('UQ_workplace_reports_user_company', ['userId', 'companyId'])
@Index(['companyId', 'reviewStatus'])
@Check(
  'CHK_workplace_reports_employment',
  isOneOf('employment', WORKPLACE_EMPLOYMENTS),
)
@Check(
  'CHK_workplace_reports_answers',
  WORKPLACE_QUESTIONS.map((question) =>
    isOneOf(question, WORKPLACE_ANSWERS),
  ).join(' AND '),
)
@Check(
  'CHK_workplace_reports_answered',
  `num_nonnulls(${WORKPLACE_QUESTIONS.map((question) => `"${question}"`).join(', ')}) > 0`,
)
@Check(
  'CHK_workplace_reports_review_status',
  isOneOf('reviewStatus', PROGRESS_REVIEW_STATUSES),
)
export class WorkplaceReport implements Record<
  WorkplaceQuestion,
  WorkplaceAnswer | null
> {
  @PrimaryGeneratedColumn()
  id: number;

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

  @Column({ type: 'varchar', length: 10 })
  employment: WorkplaceEmployment;

  /** 以下各題沒有回答時為 null */
  @Column(answerColumn)
  afterHours: WorkplaceAnswer | null;

  @Column(answerColumn)
  leave: WorkplaceAnswer | null;

  @Column(answerColumn)
  voice: WorkplaceAnswer | null;

  @Column(answerColumn)
  raise: WorkplaceAnswer | null;

  @Column(answerColumn)
  criteria: WorkplaceAnswer | null;

  @Column(answerColumn)
  transfer: WorkplaceAnswer | null;

  @Column(answerColumn)
  mentor: WorkplaceAnswer | null;

  @Column(answerColumn)
  hours: WorkplaceAnswer | null;

  @Column(answerColumn)
  funding: WorkplaceAnswer | null;

  @Column(answerColumn)
  bond: WorkplaceAnswer | null;

  @Column({ type: 'varchar', length: 20, default: 'PENDING' })
  reviewStatus: ProgressReviewStatus;

  /** 內容每改一次加一，審核員只能處理看過的版本 */
  @Column({ type: 'int', default: 1 })
  version: number;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;
}
