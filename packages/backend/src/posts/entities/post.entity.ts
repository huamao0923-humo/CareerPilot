// Path: src/posts/entities/post.entity.ts
import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';

import type { User } from '../../users/entities/user.entity';
import type { Company } from '../../companies/entities/company.entity';

// 避免循環依賴的動態引入
const getUserEntity = () => require('../../users/entities/user.entity').User;
const getCompanyEntity = () => require('../../companies/entities/company.entity').Company;

import { PostType, InterviewStatus } from '../post.enum';
import { SalaryUnit } from '../salary.enum'; 

@Entity('posts')
export class Post {
  @PrimaryGeneratedColumn()
  id: number;

  // ==========================================
  // 1. 必填共用欄位
  // ==========================================
  @Column({ type: 'enum', enum: PostType, default: PostType.WORK })
  type: PostType;

  @ManyToOne(getCompanyEntity, (company: Company) => company.posts, { onDelete: 'CASCADE', nullable: false })
  @JoinColumn({ name: 'companyId' })
  company: Company; 

  @Column()
  companyId: number;

  @Column({ nullable: true })
  city: string;

  @Column({ nullable: true })
  department: string;

  // ==========================================
  // 💰 2. 薪資與獎金 (原始輸入 + 計算結果)
  // ==========================================
  
  // A. 原始輸入薪資
  @Column()
  salary: number;

  @Column({ type: 'enum', enum: SalaryUnit, default: SalaryUnit.MONTHLY })
  salaryUnit: SalaryUnit; 

  // B. 獎金與年終 (原始輸入)
  @Column({ type: 'float', nullable: true, default: 0 }) 
  bonusAmount: number; 

  @Column({ type: 'enum', enum: SalaryUnit, default: SalaryUnit.MONTH_COUNT })
  bonusUnit: SalaryUnit;

  @Column({ type: 'float', nullable: true, default: 0 }) 
  yearEndBonusAmount: number; 

  @Column({ type: 'enum', enum: SalaryUnit, default: SalaryUnit.MONTH_COUNT })
  yearEndBonusUnit: SalaryUnit;

  // C. 後端計算欄位 (用於排行與統計)
  // 總年薪 (TWD)
  @Column({ type: 'int', nullable: true, default: 0 })
  calculatedAnnualSalary: number;

  // 平均月薪 (TWD) - 包含獎金與年終
  @Column({ type: 'int', nullable: true, default: 0 })
  calculatedAverageMonthlySalary: number;

  // D. 薪資結構設定 (JSON)
  // 用於儲存前端的 salaryConfig (例如: 是否包含年終、獎金單位是月份還是金額)
  @Column({ type: 'simple-json', nullable: true })
  salaryStructure: {
      annualIncludesAll?: boolean;
      bonusType?: string;
      yearEndType?: string;
  };
  
  // ==========================================
  // 3. 評分系統 (新增未來發展性)
  // ==========================================

  // 共用評分：環境評分
  @Column({ type: 'float', nullable: true, default: 3 }) 
  environmentRating: number;

  // 🔥 [新增] 共用評分：未來發展性
  @Column({ type: 'float', nullable: true, default: 3 })
  futureDevelopmentRating: number;

  // 面試分享專用評分
  @Column({ type: 'float', nullable: true })
  hrRating: number; 

  @Column({ type: 'float', nullable: true })
  interviewContentRating: number;

  @Column({ type: 'float', nullable: true })
  replyEfficiencyRating: number;
  
  // 職場分享專用評分
  @Column({ type: 'float', nullable: true })
  workloadRating: number;

  @Column({ type: 'float', nullable: true })
  overtimeRating: number; 

  @Column({ type: 'float', nullable: true })
  teamAtmosphereRating: number;

  @Column({ type: 'float', nullable: true })
  managerStyleRating: number;
  
  // ==========================================
  // 4. User 關聯
  // ==========================================
  @ManyToOne(getUserEntity, (user: User) => user.posts, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user: User; 

  @Column()
  userId: number; 

  // ==========================================
  // 5. 面試分享專用欄位 (Interview Specific)
  // ==========================================

  @Column({ type: 'varchar', nullable: true, default: InterviewStatus.PASS })
  interviewStatus: InterviewStatus; 

  @Column({ nullable: true })
  jobTitle: string;

  @Column({ nullable: true })
  interviewDate: string;

  @Column({ type: 'text', nullable: true })
  jobDescription: string; 

  @Column({ type: 'text', nullable: true })
  interviewExperience: string; 


  // ==========================================
  // 6. 職場分享專用欄位 (Work Specific)
  // ==========================================

  @Column({ nullable: true })
  startDate: string;

  @Column({ nullable: true })
  departmentSize: string;

  @Column({ type: 'float', nullable: true, default: 0 })
  totalWorkYears: number;

  @Column({ type: 'float', nullable: true, default: 0 })
  workYearsAtCompany: number; 

  @Column({ nullable: true })
  currentJobTitle: string; 

  @Column({ type: 'text', nullable: true })
  workContent: string; 

  // ==========================================
  // 7. 其他共用
  // ==========================================

  @Column({ type: 'text', nullable: true })
  advice: string; 

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}