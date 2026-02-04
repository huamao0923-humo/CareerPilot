// src/user-unlock/entities/user-unlock.entity.ts
import { Entity, PrimaryGeneratedColumn, ManyToOne, CreateDateColumn, JoinColumn, Column, Unique } from 'typeorm';

// 🔥 1. 改回標準 import (路徑要對)
import { User } from '../../users/entities/user.entity';
import { Post } from '../../posts/entities/post.entity'; 

@Entity('user_unlocks') 
@Unique(['userId', 'postId']) 
export class UserUnlock {
    @PrimaryGeneratedColumn()
    id: number;

    @CreateDateColumn()
    unlockedAt: Date; 

    // --- 關聯 User ---
    // 🔥 2. 關鍵修正：
    //    a. 使用箭頭函式 () => User 解決循環依賴
    //    b. 補上第二個參數 (user) => user.unlockedPosts (這就是您缺失的 Metadata！)
    @ManyToOne(() => User, (user) => user.unlockedPosts, { onDelete: 'CASCADE', nullable: false })
    @JoinColumn({ name: 'userId' })
    user: User; 

    @Column()
    userId: number; 

    // --- 關聯 Post ---
    @ManyToOne(() => Post, { onDelete: 'CASCADE', nullable: false })
    @JoinColumn({ name: 'postId' })
    post: Post;

    @Column()
    postId: number; 
}