// Path: src/users/entities/user.entity.ts
import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  OneToMany,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Post } from '../../posts/entities/post.entity';
import { Interview } from '../../interviews/entities/interview.entity';
import { WorkShare } from '../../work-shares/entities/work-share.entity';
import { UserUnlock } from '../../user-unlock/entities/user-unlock.entity';

@Entity('users')
export class User {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ unique: true })
    email: string;

    // ✅ 修正：允許密碼為空（Bot 或第三方登入不需要密碼）
    @Column({ nullable: true })
    password?: string;

    @Column()
    nickname: string;

    // ✅ 修正：新增 googleId 欄位
    @Column({ nullable: true })
    googleId?: string;

    // 這裡僅儲存公司名稱字串，不強制關聯 Company Table，避免循環依賴與種子資料困難
    @Column({ nullable: true })
    companyName: string;

    @Column({ nullable: true })
    jobTitle: string;

    @Column({ nullable: true })
    yearsOfExperience: number;

    @Column({ nullable: true })
    currentJobTenure: number;

    @Column({ default: 30 }) 
    t_coins: number;

    @Column({ type: 'varchar', nullable: true, select: false })
    resetPasswordToken: string | null; 

    @Column({ type: 'timestamp', nullable: true, select: false })
    resetPasswordExpires: Date | null; 

    // --- 關聯設定 ---

    @OneToMany(() => Post, (post) => post.user) 
    posts: Post[]; 

    @OneToMany(() => Interview, (interview) => interview.user)
    interviews: Interview[];

    @OneToMany(() => WorkShare, (workShare) => workShare.user)
    workShares: WorkShare[];

    @OneToMany(() => UserUnlock, (unlock) => unlock.user)
    unlockedPosts: UserUnlock[]; 

    @CreateDateColumn()
    createdAt: Date;

    @UpdateDateColumn()
    updatedAt: Date;
}