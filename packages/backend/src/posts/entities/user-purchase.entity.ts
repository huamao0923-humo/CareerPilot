import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity('user_purchases')
export class UserPurchase {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  userId: number; // 誰買的

  @Column()
  postId: number; // 買了哪一篇

  @Column()
  price: number; // 當時買多少錢 (紀錄一下比較好，以免未來漲價)

  @CreateDateColumn()
  purchasedAt: Date; // 購買時間
}