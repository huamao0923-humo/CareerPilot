// Path: src/companies/entities/company.entity.ts
import { 
  Entity, 
  PrimaryGeneratedColumn, 
  Column, 
  OneToMany, 
  CreateDateColumn, 
  UpdateDateColumn, 
  Index 
} from 'typeorm';
import { Post } from '../../posts/entities/post.entity'; 
import { Interview } from '../../interviews/entities/interview.entity';
import { WorkShare } from '../../work-shares/entities/work-share.entity';

@Entity('companies')
export class Company {
  @PrimaryGeneratedColumn()
  id: number;

  @Index() // 加快名稱搜尋
  @Column() 
  name: string; 

  @Column({ unique: true, nullable: true })
  taxId: string; 

  // 👇 這行最重要！程式碼必須承認這個欄位的存在
  @Index()
  @Column({ nullable: true })
  industry: string;

  @Index() 
  @Column({ 
    type: 'bigint', 
    nullable: true, 
    comment: '實收資本額',
    transformer: {
      to: (value: any) => {
        if (value === null || value === undefined) return null;
        const num = Number(value);
        return isNaN(num) ? '0' : num.toString();
      },
      from: (value: string) => (value ? parseInt(value, 10) : 0)
    }
  })
  capital: number; 

  @Column({ nullable: true })
  address: string;

  @Column({ nullable: true })
  websiteUrl: string;

  @Column({ nullable: true })
  logoUrl: string; 

  @Column({ nullable: true })
  createdById: number;

  @Column({ default: 0 })
  reviewCount: number;

  // --- 關聯設定 (這些要留著，因為正式環境需要關聯) ---
  
  @OneToMany(() => Post, (post) => post.company)
  posts: Post[];

  @OneToMany(() => Interview, (interview) => interview.company)
  interviews: Interview[];

  @OneToMany(() => WorkShare, (workShare) => workShare.company)
  workShares: WorkShare[];

  @CreateDateColumn()
  createdAt: Date; 

  @UpdateDateColumn()
  updatedAt: Date;
}