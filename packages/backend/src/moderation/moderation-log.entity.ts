import type {
  EditorialAction,
  ModerationAction,
  ProgressReview,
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
} from 'typeorm';
import { MODERATION_ACTIONS, PROGRESS_ACTIONS, isOneOf } from '../common/enums';
import { EditorialItem } from '../editorial/editorial-item.entity';
import { ProgressReport } from '../progress/progress-report.entity';
import { QaPost } from '../qa/qa-post.entity';
import { Submission } from '../submissions/submission.entity';
import { User } from '../users/user.entity';
import { WorkplaceReport } from '../workplace/workplace-report.entity';

/** 投稿、編輯內容、進度回報、工作體驗、問答或審核員帳號刪除後仍保留紀錄，只清空關聯 */
@Entity('moderation_logs')
@Check(
  'CHK_moderation_logs_action',
  isOneOf('action', [
    ...MODERATION_ACTIONS,
    'RESOLVE_REPORT',
    'WITHDRAW',
    ...PROGRESS_ACTIONS,
  ]),
)
export class ModerationLog {
  @PrimaryGeneratedColumn()
  id: number;

  @Index()
  @Column({ type: 'int', nullable: true })
  submissionId: number | null;

  @ManyToOne(() => Submission, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'submissionId' })
  submission?: Submission | null;

  @Index()
  @Column({ type: 'int', nullable: true })
  editorialItemId: number | null;

  @ManyToOne(() => EditorialItem, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'editorialItemId' })
  editorialItem?: EditorialItem | null;

  @Index()
  @Column({ type: 'int', nullable: true })
  progressReportId: number | null;

  @ManyToOne(() => ProgressReport, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'progressReportId' })
  progressReport?: ProgressReport | null;

  @Index()
  @Column({ type: 'int', nullable: true })
  workplaceReportId: number | null;

  @ManyToOne(() => WorkplaceReport, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'workplaceReportId' })
  workplaceReport?: WorkplaceReport | null;

  @Index()
  @Column({ type: 'int', nullable: true })
  qaPostId: number | null;

  @ManyToOne(() => QaPost, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'qaPostId' })
  qaPost?: QaPost | null;

  @Column({ type: 'int', nullable: true })
  moderatorId: number | null;

  @ManyToOne(() => User, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'moderatorId' })
  moderator?: User | null;

  @Column({ type: 'varchar', length: 30 })
  action:
    | ModerationAction['action']
    | EditorialAction['action']
    | ProgressReview['action']
    | 'RESOLVE_REPORT';

  @Column({ type: 'varchar', length: 500, nullable: true })
  note: string | null;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;
}
