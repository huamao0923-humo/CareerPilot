import {
  Check,
  Column,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';

/** 勞動部職類別薪資調查：行業大類 × 職類（元） */
@Entity('occupation_wages')
@Unique(['year', 'industryCode', 'occupation'])
@Index(['occupation', 'year'])
@Check('CHK_occupation_wages_year', `"year" BETWEEN 2000 AND 2100`)
@Check(
  'CHK_occupation_wages_amounts',
  `"employees" >= 0 AND "monthlyRegular" > 0 AND "annual" > 0`,
)
export class OccupationWage {
  @PrimaryGeneratedColumn()
  id: number;

  /** 月薪的資料年度（西元）；全年薪資為前一年度 */
  @Column({ type: 'smallint' })
  year: number;

  @Column({ type: 'char', length: 10 })
  industryCode: string;

  @Column({ type: 'varchar', length: 50 })
  industry: string;

  @Column({ type: 'varchar', length: 100 })
  occupation: string;

  @Column({ type: 'int', nullable: true })
  employees: number | null;

  @Column({ type: 'int' })
  monthlyRegular: number;

  @Column({ type: 'int', nullable: true })
  annual: number | null;
}
