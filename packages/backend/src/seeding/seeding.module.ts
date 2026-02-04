// src/seeding/seeding.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SeedingService } from './seeding.service';
import { SeedingController } from './seeding.controller';

// 引入 User Entity (因為你在 SeedingService 裡有用 UserRepository)
import { User } from '../users/entities/user.entity';

// 🔥 1. 引入擁有那些 Service 的模組
import { PostsModule } from '../posts/posts.module';
import { CompaniesModule } from '../companies/companies.module';

@Module({
  imports: [
    // 這是給 UserRepository 用的
    TypeOrmModule.forFeature([User]),

    // 🔥 2. 將其他模組加到 imports 陣列
    // 這樣 SeedingService 才能使用 PostsService 和 CompaniesService
    PostsModule,
    CompaniesModule
  ],
  controllers: [SeedingController],
  providers: [SeedingService],
})
export class SeedingModule {}