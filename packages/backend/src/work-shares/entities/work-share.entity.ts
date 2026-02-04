// Path: src/work-shares/entities/work-share.entity.ts
import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { Company } from '../../companies/entities/company.entity';
import { SalaryUnit } from '../../posts/salary.enum';

@Entity('work_shares')
export class WorkShare {
  @PrimaryGeneratedColumn()
  id: number;

  // --- 關聯 ---
  @ManyToOne(() => Company, (company) => company.workShares, { onDelete: 'CASCADE', nullable: false })
  @JoinColumn({ name: 'companyId' })
  company: Company;

  @Column()
  companyId: number;

  @ManyToOne(() => User, (user) => user.workShares, { onDelete: 'CASCADE', nullable: false })
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column()
  userId: number;

  // --- 基本資訊 ---
  @Column()
  jobTitle: string; // 現職職稱

  @Column()
  department: string; // 部門

  @Column()
  departmentSize: string; // 部門人數 (Enum or String)

  @Column()
  city: string; // 工作地點

  @Column()
  startDate: string; // 到職年月 (YYYY-MM)

  @Column({ type: 'float', default: 0 })
  workYearsAtCompany: number; // 現職年資

  @Column({ type: 'float', default: 0 })
  totalWorkYears: number; // 總年資

  // --- 薪資情報 ---
  @Column()
  salary: number;

  @Column({ type: 'enum', enum: SalaryUnit, default: SalaryUnit.MONTHLY })
  salaryUnit: SalaryUnit;

  @Column({ type: 'float', default: 0 })
  bonusAmount: number;

  @Column({ type: 'float', default: 0 })
  yearEndBonusAmount: number;

  @Column({ type: 'simple-json', nullable: true })
  salaryStructure: {
      annualIncludesAll?: boolean;
      bonusType?: string;
      yearEndType?: string;
  };

  // --- 內容與建議 ---
  @Column({ type: 'text' })
  workContent: string; // 工作內容與心得 (>=200字)

  @Column({ type: 'text', nullable: true })
  advice: string; // 給新人的建議 (>=150字)

  // --- 評分系統 (職場專用) ---
  @Column({ type: 'float', default: 3 })
  environmentRating: number; // 環境評分

  @Column({ type: 'float', default: 3 })
  workloadRating: number; // 工作負荷

  @Column({ type: 'float', default: 3 })
  overtimeRating: number; // 加班頻率

  @Column({ type: 'float', default: 3 })
  teamAtmosphereRating: number; // 部門氣氛

  @Column({ type: 'float', default: 3 })
  managerStyleRating: number; // 主管風格

  @Column({ type: 'float', default: 3 })
  futureDevelopmentRating: number; // 未來發展性

  // --- 系統欄位 ---
  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}