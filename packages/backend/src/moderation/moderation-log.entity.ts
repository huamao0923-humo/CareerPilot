import type {
  CompanyAction,
  EditorialAction,
  MemberAction,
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
import {
  COMPANY_ACTIONS,
  MEMBER_ACTIONS,
  MODERATION_ACTIONS,
  PROGRESS_ACTIONS,
  isOneOf,
} from '../common/enums';
import { Company } from '../companies/company.entity';
import { EditorialItem } from '../editorial/editorial-item.entity';
import { ProgressReport } from '../progress/progress-report.entity';
import { QaPost } from '../qa/qa-post.entity';
import { Submission } from '../submissions/submission.entity';
import { User } from '../users/user.entity';
import { WorkplaceReport } from '../workplace/workplace-report.entity';

/** 對象或審核員帳號刪除後仍保留紀錄，只清空關聯 */
@Entity('moderation_logs')
@Check(
  'CHK_moderation_logs_action',
  isOneOf('action', [
    ...MODERATION_ACTIONS,
    'RESOLVE_REPORT',
    'WITHDRAW',
    ...PROGRESS_ACTIONS,
    ...MEMBER_ACTIONS,
    ...COMPANY_ACTIONS,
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

  @Index()
  @Column({ type: 'int', nullable: true })
  companyId: number | null;

  @ManyToOne(() => Company, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'companyId' })
  company?: Company | null;

  /** 在會員管理操作的對象；從內容停用作者時不記，紀錄才不會透露內容是誰寫的 */
  @Index()
  @Column({ type: 'int', nullable: true })
  memberId: number | null;

  @ManyToOne(() => User, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'memberId' })
  member?: User | null;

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
    | MemberAction['action']
    | CompanyAction
    | 'RESOLVE_REPORT';

  @Column({ type: 'varchar', length: 500, nullable: true })
  note: string | null;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;
}
