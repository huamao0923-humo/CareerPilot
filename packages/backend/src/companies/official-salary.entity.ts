import type { OfficialSalary as OfficialSalaryDto } from '@careerpilot/shared';
import {
  Check,
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import { isOneOf, OFFICIAL_SALARY_SOURCES } from '../common/enums';
import { Company } from './company.entity';

/** 公開資訊觀測站：全公司非主管全時員工薪資（元），不分職務 */
@Entity('official_salaries')
@Unique(['companyId', 'year'])
@Index(['year', 'medianAnnual'])
@Check('CHK_official_salaries_year', `"year" BETWEEN 2000 AND 2100`)
@Check(
  'CHK_official_salaries_amounts',
  `"averageAnnual" > 0 AND "medianAnnual" > 0`,
)
@Check(
  'CHK_official_salaries_source',
  isOneOf('source', OFFICIAL_SALARY_SOURCES),
)
export class OfficialSalary {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'int' })
  companyId: number;

  @ManyToOne(() => Company, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'companyId' })
  company?: Company;

  /** 西元年 */
  @Column({ type: 'smallint' })
  year: number;

  @Column({ type: 'int', nullable: true })
  averageAnnual: number | null;

  @Column({ type: 'int', nullable: true })
  medianAnnual: number | null;

  @Column({ type: 'double precision', nullable: true })
  medianChangePct: number | null;

  @Column({ type: 'varchar', length: 10, default: 'OPENAPI' })
  source: OfficialSalaryDto['source'];
}
