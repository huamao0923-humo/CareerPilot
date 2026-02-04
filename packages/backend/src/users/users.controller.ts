// src/users/users.controller.ts
import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Request, BadRequestException } from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
// 引入 PostsService
import { PostsService } from '../posts/posts.service'; 
// 🚨 確保路徑正確：引入 JWT Guard 和 Request 類型
import { JwtAuthGuard } from '@/auth/jwt-auth.guard'; 

@Controller('users')
export class UsersController {
  constructor(
    private readonly usersService: UsersService,
    private readonly postsService: PostsService, // ✨ 注入 PostsService
  ) {}

  // 輔助函式：統一從 JWT Payload 中取得使用者 ID
  private getUserIdFromRequest(req: any): number {
      // 由於 JWT Payload 的 key 可能因配置而異 (id 或 userId)，我們同時嘗試讀取
      const id = req.user.userId || req.user.id;
      if (!id) {
          console.error('⚠️ JWT Payload 中找不到有效的 ID:', req.user);
          throw new BadRequestException('無法識別使用者身份');
      }
      return Number(id);
  }

  // 1. 註冊使用者 (無需 Guard)
  @Post()
  create(@Body() createUserDto: CreateUserDto) {
    return this.usersService.create(createUserDto);
  }

  // ===========================================
  // ✨✨✨ 會員中心：個人資料 API ✨✨✨
  // ===========================================

  // 2. 取得個人資料 (GET /users/profile)
  @UseGuards(JwtAuthGuard)
  @Get('profile')
  async getProfile(@Request() req) {
    // 這裡使用 email 撈取，因為 email 幾乎保證存在且唯一
    const user = await this.usersService.findOneByEmail(req.user.email);
    
    if (!user) return {}; 
    
    const { password, ...result } = user;
    return result;
  }

  // 3. 更新個人資料 (PATCH /users/profile)
  @UseGuards(JwtAuthGuard)
  @Patch('profile')
  async updateProfile(@Request() req, @Body() updateUserDto: UpdateUserDto) {
    // ✨ 修正：使用統一的 ID 獲取邏輯
    const currentUserId = this.getUserIdFromRequest(req);
    
    // 這裡我們直接傳遞 ID 給 service，讓 service 處理更新
    const user = await this.usersService.updateProfile(currentUserId, updateUserDto);
    
    const { password, ...result } = user;
    return result;
  }
  
  // ===========================================
  // ✨✨✨ 會員中心：文章列表 API ✨✨✨
  // ===========================================

  // 4. 取得我發布的文章 (GET /users/my-posts)
  @UseGuards(JwtAuthGuard)
  @Get('my-posts')
  async getMyPosts(@Request() req) {
    // ✨ 修正：使用統一的 ID 獲取邏輯
    const currentUserId = this.getUserIdFromRequest(req);
    
    // 🚨 Debug Log
    console.log(`[GET /users/my-posts] 請求者 ID: ${currentUserId}`);
    
    return this.postsService.findByUserId(currentUserId);
  }

  // 5. 取得我解鎖的文章 (GET /users/unlocked-posts)
  @UseGuards(JwtAuthGuard)
  @Get('unlocked-posts')
  async getUnlockedPosts(@Request() req) {
    // ✨ 修正：使用統一的 ID 獲取邏輯
    const currentUserId = this.getUserIdFromRequest(req);
    
    // 🚨 Debug Log
    console.log(`[GET /users/unlocked-posts] 請求者 ID: ${currentUserId}`);
    
    return this.postsService.findUnlockedByUserId(currentUserId);
  }


  // ===========================================
  // ⛔ 舊的 Admin API (保持註釋或移除)
  // ===========================================

  /* @Get()
  findAll() {
    return this.usersService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.usersService.findOne(+id);
  }
  */
  
  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  remove(@Param('id') id: string) {
    // ⚠️ 實際應用中，應該確認刪除者是否為文章作者本人或 Admin
    return this.usersService.remove(+id);
  }
}