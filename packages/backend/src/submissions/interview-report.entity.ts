import type { InterviewResult } from '@careerpilot/shared';
import {
  Check,
  Column,
  Entity,
  Generated,
  JoinColumn,
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { INTERVIEW_RESULTS, isOneOf } from '../common/enums';
import { Submission } from './submission.entity';

@Entity('interview_reports')
@Check(
  'CHK_interview_reports_month',
  `"interviewMonth" ~ '^[0-9]{4}-(0[1-9]|1[0-2])$'`,
)
@Check('CHK_interview_reports_result', isOneOf('result', INTERVIEW_RESULTS))
@Check('CHK_interview_reports_difficulty', `"difficulty" BETWEEN 1 AND 5`)
@Check('CHK_interview_reports_rounds', `"rounds" BETWEEN 1 AND 20`)
@Check(
  'CHK_interview_reports_process',
  `char_length("process") BETWEEN 50 AND 5000`,
)
@Check('CHK_interview_reports_questions', `cardinality("questions") <= 10`)
@Check('CHK_interview_reports_advice', `char_length("advice") <= 1000`)
export class InterviewReport {
  @PrimaryGeneratedColumn()
  id: number;

  /** 對外識別碼；與薪資的 publicId 不同，避免兩邊被連結 */
  @Column({ type: 'uuid', unique: true })
  @Generated('uuid')
  publicId: string;

  @Column({ type: 'int' })
  submissionId: number;

  @OneToOne(() => Submission, (submission) => submission.interview, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'submissionId' })
  submission?: Submission;

  /** YYYY-MM */
  @Column({ type: 'char', length: 7 })
  interviewMonth: string;

  @Column({ type: 'varchar', length: 20 })
  result: InterviewResult;

  @Column({ type: 'smallint' })
  difficulty: number;

  @Column({ type: 'smallint', nullable: true })
  rounds: number | null;

  @Column({ type: 'text' })
  process: string;

  @Column({ type: 'text', array: true, default: '{}' })
  questions: string[];

  @Column({ type: 'text', nullable: true })
  advice: string | null;
}
