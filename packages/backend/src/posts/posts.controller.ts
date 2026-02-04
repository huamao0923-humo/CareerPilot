// Path: src/posts/posts.controller.ts
import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { PostsService } from './posts.service';
import { PostsSeedService } from './posts.seed.service'; 
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';
import { GetUser } from '../auth/get-user.decorator'; 
import { User } from '../users/entities/user.entity';
import { OptionalJwtAuthGuard } from '../auth/optional-jwt-auth.guard';

@Controller('posts')
export class PostsController {
  constructor(
    private readonly postsService: PostsService,
    private readonly postsSeedService: PostsSeedService, 
  ) {}

  // 資料種子測試入口
  @Post('seed-test') 
  async runSeed() {
    console.log('🚀 [Seed] 收到匯入請求，開始執行種子資料匯入...');
    return await this.postsSeedService.seedInterviewPosts();
  }

  @Post()
  @UseGuards(AuthGuard('jwt'))
  create(@Body() createPostDto: CreatePostDto, @GetUser() user: User) {
    return this.postsService.create(createPostDto, user);
  }

  @Get()
  findAll() {
    return this.postsService.findAll();
  }

  @Get(':id')
  @UseGuards(OptionalJwtAuthGuard) 
  findOne(
    @Param('id') id: string, 
    @GetUser() user: User, 
    @Query('unlock') unlock: any 
  ) {
    const shouldUnlock = String(unlock) === 'true';
    return this.postsService.findOne(+id, user, shouldUnlock);
  }

  @Patch(':id')
  @UseGuards(AuthGuard('jwt'))
  update(@Param('id') id: string, @Body() updatePostDto: UpdatePostDto) {
    return this.postsService.update(+id, updatePostDto);
  }

  @Delete(':id')
  @UseGuards(AuthGuard('jwt'))
  remove(@Param('id') id: string) {
    return this.postsService.remove(+id);
  }
}