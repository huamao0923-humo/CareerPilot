import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('job_roles')
export class JobRole {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 60, unique: true })
  slug: string;

  @Column({ type: 'varchar', length: 50, unique: true })
  name: string;

  @Column({ type: 'varchar', length: 30 })
  category: string;

  @Column({ type: 'text', array: true, default: '{}' })
  aliases: string[];

  /** 對應 occupation_wages.occupation；沒有合適職類時為 null */
  @Column({ type: 'varchar', length: 100, nullable: true })
  occupationName: string | null;
}
