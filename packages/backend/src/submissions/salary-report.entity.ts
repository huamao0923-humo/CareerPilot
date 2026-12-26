import type { OvertimeLevel, SalaryKind } from '@careerpilot/shared';
import {
  Check,
  Column,
  Entity,
  Generated,
  JoinColumn,
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { OVERTIME_LEVELS, SALARY_KINDS, isOneOf } from '../common/enums';
import { Submission } from './submission.entity';

@Entity('salary_reports')
@Check('CHK_salary_reports_kind', isOneOf('kind', SALARY_KINDS))
@Check('CHK_salary_reports_overtime', isOneOf('overtime', OVERTIME_LEVELS))
@Check('CHK_salary_reports_year', `"year" BETWEEN 2000 AND 2100`)
@Check(
  'CHK_salary_reports_base',
  `"baseMonthly" BETWEEN 10000 AND 2000000 AND "guaranteedBonusMonths" BETWEEN 0 AND 24`,
)
@Check(
  'CHK_salary_reports_annual_amounts',
  `"holidayBonusAnnual" BETWEEN 0 AND 50000000 AND "variableBonusAnnual" BETWEEN 0 AND 50000000 AND "stockAnnual" BETWEEN 0 AND 50000000`,
)
@Check('CHK_salary_reports_experience', `"yearsExperience" BETWEEN 0 AND 60`)
@Check(
  'CHK_salary_reports_total',
  `"totalAnnual" = "guaranteedAnnual" + "holidayBonusAnnual" + "variableBonusAnnual" + "stockAnnual"`,
)
export class SalaryReport {
  @PrimaryGeneratedColumn()
  id: number;

  /** 對外識別碼；與面試的 publicId 不同，避免兩邊被連結 */
  @Column({ type: 'uuid', unique: true })
  @Generated('uuid')
  publicId: string;

  @Column({ type: 'int' })
  submissionId: number;

  @OneToOne(() => Submission, (submission) => submission.salary, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'submissionId' })
  submission?: Submission;

  @Column({ type: 'varchar', length: 20 })
  kind: SalaryKind;

  /** 薪資所屬年度（西元） */
  @Column({ type: 'smallint' })
  year: number;

  @Column({ type: 'int' })
  baseMonthly: number;

  @Column({
    type: 'numeric',
    precision: 3,
    scale: 1,
    transformer: {
      to: (value: number) => value,
      from: (value: string) => Number(value),
    },
  })
  guaranteedBonusMonths: number;

  @Column({ type: 'int' })
  holidayBonusAnnual: number;

  @Column({ type: 'int' })
  variableBonusAnnual: number;

  @Column({ type: 'int' })
  stockAnnual: number;

  @Column({ type: 'smallint' })
  yearsExperience: number;

  @Column({ type: 'varchar', length: 20, nullable: true })
  overtime: OvertimeLevel | null;

  /** 投稿時由後端依 SPEC 公式計算後存入 */
  @Column({ type: 'int' })
  guaranteedAnnual: number;

  @Column({ type: 'int' })
  totalAnnual: number;

  /** 審核通過時設定。同時含面試的投稿會延後，兩邊才不會同時出現而被看出是同一人 */
  @Column({ type: 'timestamptz', nullable: true })
  visibleFrom: Date | null;
}
