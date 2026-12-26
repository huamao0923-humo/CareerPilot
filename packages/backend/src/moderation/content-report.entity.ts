import type { ReportReason, ReportTarget } from '@careerpilot/shared';
import {
  Check,
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { QA_KINDS, REPORT_REASONS, isOneOf } from '../common/enums';
import { QaPost } from '../qa/qa-post.entity';
import { Submission } from '../submissions/submission.entity';
import { User } from '../users/user.entity';

/** 檢舉 */
@Entity('content_reports')
@Index(['status', 'createdAt'])
@Index(['submissionId', 'status'])
@Index(['qaPostId', 'status'])
@Check(
  'CHK_content_reports_target_type',
  isOneOf('targetType', ['INTERVIEW', 'SALARY', ...QA_KINDS]),
)
@Check(
  'CHK_content_reports_target',
  `num_nonnulls("submissionId", "qaPostId") = 1`,
)
@Check('CHK_content_reports_reason', isOneOf('reason', REPORT_REASONS))
@Check('CHK_content_reports_status', isOneOf('status', ['OPEN', 'RESOLVED']))
@Check(
  'CHK_content_reports_detail',
  `char_length("detail") BETWEEN 10 AND 2000`,
)
export class ContentReport {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 20 })
  targetType: ReportTarget;

  /** 與 qaPostId 恰有一個 */
  @Column({ type: 'int', nullable: true })
  submissionId: number | null;

  @ManyToOne(() => Submission, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'submissionId' })
  submission?: Submission | null;

  @Column({ type: 'int', nullable: true })
  qaPostId: number | null;

  @ManyToOne(() => QaPost, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'qaPostId' })
  qaPost?: QaPost | null;

  @Column({ type: 'varchar', length: 20 })
  reason: ReportReason;

  @Column({ type: 'text' })
  detail: string;

  @Column({ type: 'varchar', length: 254, nullable: true })
  contactEmail: string | null;

  @Column({ type: 'varchar', length: 20, default: 'OPEN' })
  status: 'OPEN' | 'RESOLVED';

  @Column({ type: 'varchar', length: 500, nullable: true })
  resolution: string | null;

  @Column({ type: 'int', nullable: true })
  resolvedByUserId: number | null;

  @ManyToOne(() => User, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'resolvedByUserId' })
  resolvedBy?: User | null;

  @Column({ type: 'timestamptz', nullable: true })
  resolvedAt: Date | null;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;
}
