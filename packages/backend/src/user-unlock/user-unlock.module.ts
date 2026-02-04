// src/user-unlock/user-unlock.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserUnlock } from './entities/user-unlock.entity'; 

@Module({
  imports: [TypeOrmModule.forFeature([UserUnlock])], 
  exports: [TypeOrmModule] 
})
// 👇 關鍵修正：必須要有 'export' 這個字，外部才能引用它！
export class UserUnlockModule {}