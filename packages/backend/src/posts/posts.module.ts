// Path: src/posts/posts.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PostsService } from './posts.service';
import { PostsSeedService } from './posts.seed.service'; // ✅ 1. 引入 Seed Service
import { PostsController } from './posts.controller';

// 引入實體
import { Post } from './entities/post.entity';
import { User } from '../users/entities/user.entity';
import { Company } from '../companies/entities/company.entity'; // ✅ 2. 引入 Company 實體
import { UserUnlock } from '../user-unlock/entities/user-unlock.entity';

// 引入其他模組
import { CompaniesModule } from '../companies/companies.module';

@Module({
  imports: [
    // 注入 Repository：讓 Service 能直接操作這些資料表
    // ✅ 3. 加入 Company 到 forFeature 中，讓 SeedService 可以直接使用 Repository
    TypeOrmModule.forFeature([Post, User, Company, UserUnlock]),
    
    // 注入 CompaniesModule：讓 PostsService 能使用 CompaniesService
    CompaniesModule, 
  ],
  controllers: [PostsController],
  providers: [
    PostsService, 
    PostsSeedService // ✅ 4. 註冊 Seed Service 供 Controller 調用
  ],
  
  // 🔥 重要：導出 Service，讓其他模組（如 SeedingModule）能使用它
  exports: [PostsService, PostsSeedService],
})
export class PostsModule {}