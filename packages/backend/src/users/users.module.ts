// src/users/users.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { User } from './entities/user.entity';
import { PostsModule } from '../posts/posts.module'; // 🚨 確保路徑正確

@Module({
  imports: [
    TypeOrmModule.forFeature([User]),
    PostsModule, // ✨ 將 PostsModule 加入 imports
  ],
  controllers: [UsersController],
  providers: [UsersService],
  // ✨ 新增這行：把 Service 匯出，讓 AuthModule 可以用它來查帳號密碼
  exports: [UsersService], 
})
export class UsersModule {}