import type { JobSalaryType } from '@careerpilot/shared';
import { Check, Column, Entity, Index, PrimaryColumn } from 'typeorm';
import { isOneOf } from '../common/enums';

export const JOB_SALARY_TYPES = [
  'MONTHLY',
  'HOURLY',
  'DAILY',
  'PIECE',
  'OVER_40K',
] as const satisfies readonly JobSalaryType[];

/**
 * 台灣就業通公開職缺，每次匯入整批取代。
 * 不存工作內容：裡面可能有聯絡人姓名、電話與 Email，要看細節請連回原頁。
 */
@Entity('job_openings')
@Index('IDX_job_openings_city_district', ['city', 'district'])
@Index('IDX_job_openings_category_city', ['categoryCode', 'city'])
@Check('CHK_job_openings_salary_type', isOneOf('salaryType', JOB_SALARY_TYPES))
export class JobOpening {
  /** 台灣就業通的職缺編號 */
  @PrimaryColumn({ type: 'varchar', length: 20 })
  id: string;

  @Column({ type: 'varchar', length: 100 })
  title: string;

  /** 個人雇主不存姓名 */
  @Column({ type: 'varchar', length: 100 })
  employer: string;

  @Column({ type: 'boolean' })
  partTime: boolean;

  @Column({ type: 'char', length: 2 })
  categoryCode: string;

  @Column({ type: 'varchar', length: 30 })
  category: string;

  @Column({ type: 'varchar', length: 10 })
  city: string;

  /** 來源只寫縣市時為 null */
  @Column({ type: 'varchar', length: 10, nullable: true })
  district: string | null;

  @Column({ type: 'varchar', length: 20 })
  salaryType: JobSalaryType;

  @Column({ type: 'int', nullable: true })
  salaryMin: number | null;

  @Column({ type: 'int', nullable: true })
  salaryMax: number | null;

  @Column({ type: 'varchar', length: 20 })
  experience: string;

  @Column({ type: 'varchar', length: 20 })
  education: string;

  @Column({ type: 'varchar', length: 300 })
  url: string;

  /** 來源標示的更新日期 */
  @Column({ type: 'date' })
  updatedOn: string;

  /** 「額滿為止」為 null */
  @Column({ type: 'date', nullable: true })
  closesOn: string | null;

  @Column({ type: 'timestamptz' })
  importedAt: Date;
}
