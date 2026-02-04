// src/content/content.entity.ts

import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';

// 🚨 修正 1：路徑修正
// 假設 content.entity.ts 在 src/content/，User 在 src/users/entities/user.entity.ts
// 路徑修正為：往上一層 (src) -> users -> entities -> user.entity
import { User } from '../users/entities/user.entity'; 

@Entity('content') // 對應資料庫表名: content
export class Content {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    type: 'interview' | 'salary'; 

    @Column({ default: false })
    isAnonymous: boolean; 

    @Column()
    companyName: string; 

    @Column()
    jobTitle: string; 

    @Column({ nullable: true })
    salary: string; 

    @Column({ type: 'int' })
    rating: number; 

    @Column({ type: 'text' })
    fullContent: string; 

    @Column({ default: false })
    isApproved: boolean; 

    @Column({ default: () => 'CURRENT_TIMESTAMP' })
    createdAt: Date;

    // 關聯到 User (發文者)
    // 🚨 修正 2：屬性名稱修正
    // User 實體中的 @OneToMany 屬性名為 posts
    @ManyToOne(() => User, (user) => user.posts) 
    @JoinColumn({ name: 'userId' })
    user: User;

    @Column({ nullable: true })
    userId: number; 
}