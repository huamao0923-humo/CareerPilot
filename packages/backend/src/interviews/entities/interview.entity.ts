// Path: src/interviews/entities/interview.entity.ts
import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { Company } from '../../companies/entities/company.entity';

// 沿用原本的 Enum (假設路徑不變，或之後統一搬移)
import { SalaryUnit } from '../../posts/salary.enum'; 

export enum InterviewStatus {
  PASS = 'PASS',
  FAIL = 'FAIL',
  PENDING = 'PENDING',
}

@Entity('interviews')
export class Interview {
  @PrimaryGeneratedColumn()
  id: number;

  // --- 關聯 ---
  @ManyToOne(() => Company, (company) => company.interviews, { onDelete: 'CASCADE', nullable: false })
  @JoinColumn({ name: 'companyId' })
  company: Company;

  @Column()
  companyId: number;

  @ManyToOne(() => User, (user) => user.interviews, { onDelete: 'CASCADE', nullable: false })
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column()
  userId: number;

  // --- 基本資訊 ---
  @Column()
  jobTitle: string; // 應徵職務

  @Column()
  city: string; // 面試地點

  @Column()
  interviewDate: string; // 面試年月 (YYYY-MM)

  @Column({ 
    type: 'enum', 
    enum: InterviewStatus, 
    default: InterviewStatus.PENDING 
  })
  interviewStatus: InterviewStatus; // 面試結果

  // --- 薪資情報 (面試時談到的) ---
  @Column()
  salary: number;

  @Column({ type: 'enum', enum: SalaryUnit, default: SalaryUnit.MONTHLY })
  salaryUnit: SalaryUnit;

  @Column({ type: 'float', default: 0 })
  bonusAmount: number; // 獎金 (月數或金額)

  @Column({ type: 'float', default: 0 })
  yearEndBonusAmount: number; // 年終 (月數)

  // 儲存前端的 salaryConfig (年薪是否包含全部、獎金單位等)
  @Column({ type: 'simple-json', nullable: true })
  salaryStructure: {
      annualIncludesAll?: boolean;
      bonusType?: string;
      yearEndType?: string;
  };

  // --- 內容與建議 ---
  @Column({ type: 'text' })
  interviewExperience: string; // 面試過程與考題 (>=200字)

  @Column({ type: 'text', nullable: true })
  advice: string; // 給求職者的建議 (>=150字)

  // --- 評分系統 (面試專用) ---
  @Column({ type: 'float', default: 3 })
  environmentRating: number; // 環境評分 (共用)

  @Column({ type: 'float', default: 3 })
  hrRating: number; // 人資態度

  @Column({ type: 'float', default: 3 })
  interviewContentRating: number; // 面試專業度

  @Column({ type: 'float', default: 3 })
  replyEfficiencyRating: number; // 回復效率

  @Column({ type: 'float', default: 3 })
  futureDevelopmentRating: number; // 未來發展性 (共用)

  // --- 系統欄位 ---
  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}