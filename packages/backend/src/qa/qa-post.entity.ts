import type { QaKind, SubmissionStatus, YearsBand } from '@careerpilot/shared';
import {
  Check,
  Column,
  CreateDateColumn,
  Entity,
  Generated,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import {
  QA_KINDS,
  SUBMISSION_STATUSES,
  YEARS_BANDS,
  isOneOf,
} from '../common/enums';
import { JobRole } from '../roles/job-role.entity';
import { User } from '../users/user.entity';

/** 職務頁的提問與回答 */
@Entity('qa_posts')
@Index(['roleId', 'kind', 'status'])
@Index(['kind', 'createdAt'])
@Check('CHK_qa_posts_kind', isOneOf('kind', QA_KINDS))
@Check('CHK_qa_posts_status', isOneOf('status', SUBMISSION_STATUSES))
@Check('CHK_qa_posts_years_band', isOneOf('yearsBand', YEARS_BANDS))
@Check(
  'CHK_qa_posts_target',
  `num_nonnulls("parentId", "practiceQuestion") = CASE "kind" WHEN 'ANSWER' THEN 1 ELSE 0 END`,
)
@Check(
  'CHK_qa_posts_body',
  `CASE "kind" WHEN 'ANSWER' THEN char_length("body") BETWEEN 10 AND 300 ELSE char_length("body") BETWEEN 5 AND 100 END`,
)
@Check('CHK_qa_posts_worked_in_role', `"workedInRole" OR "yearsBand" IS NULL`)
@Check(
  'CHK_qa_posts_published_at',
  `"status" <> 'PUBLISHED' OR "publishedAt" IS NOT NULL`,
)
export class QaPost {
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
  roleId: number;

  @ManyToOne(() => JobRole, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'roleId' })
  role?: JobRole;

  @Column({ type: 'varchar', length: 20 })
  kind: QaKind;

  /** 回答的網友提問；與 practiceQuestion 恰有一個 */
  @Index()
  @Column({ type: 'int', nullable: true })
  parentId: number | null;

  @ManyToOne(() => QaPost, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'parentId' })
  parent?: QaPost | null;

  /** 回答的編輯練習題全文；題目改寫或下架後就對不上，回答不再公開 */
  @Column({ type: 'text', nullable: true })
  practiceQuestion: string | null;

  @Column({ type: 'text' })
  body: string;

  /** 回答者自己填的，未查證 */
  @Column({ type: 'boolean', default: false })
  workedInRole: boolean;

  @Column({ type: 'varchar', length: 10, nullable: true })
  yearsBand: YearsBand | null;

  @Column({ type: 'varchar', length: 20, default: 'PENDING' })
  status: SubmissionStatus;

  @Column({ type: 'varchar', length: 500, nullable: true })
  moderationNote: string | null;

  @Column({ type: 'timestamptz', nullable: true })
  publishedAt: Date | null;

  @CreateDateColumn({ type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  updatedAt: Date;
}
