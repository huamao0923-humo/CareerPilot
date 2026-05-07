// src/users/users.service.ts
import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, MoreThan } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { User } from './entities/user.entity';

const BCRYPT_ROUNDS = 12;

@Injectable()
export class UsersService {
  private readonly logger = new Logger(UsersService.name);

  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
  ) {}

  // 1. 註冊使用者
  async create(userData: any) {
    try {
      const data = { ...userData };
      if (data.password) {
        data.password = await bcrypt.hash(data.password, BCRYPT_ROUNDS);
      }
      const user = this.usersRepository.create(data);
      const savedUser = (await this.usersRepository.save(user)) as unknown as User;
      this.logger.log(`User created (id=${savedUser.id}, t_coins=${savedUser.t_coins})`);
      return savedUser;
    } catch (error) {
      this.logger.error(`User creation failed: ${(error as Error).message}`);
      throw error;
    }
  }

  // 2. 查詢所有使用者
  async findAll() {
    return await this.usersRepository.find();
  }

  // 3. 透過 Email 找人
  async findOneByEmail(email: string) {
    return await this.usersRepository.findOne({ where: { email } });
  }

  // 4. 單一查詢
  async findOne(id: number) {
    const user = await this.usersRepository.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException(`找不到 ID 為 ${id} 的使用者`);
    }
    return user;
  }

  // 🚀 5. 更新重設密碼所需的 Token 與過期時間
  async updateResetToken(userId: number, token: string, expires: Date) {
    await this.usersRepository.update(userId, {
      resetPasswordToken: token,
      resetPasswordExpires: expires,
    });
  }

  // 🚀 6. 透過 Token 尋找有效的使用者 (必須未過期)
  async findByResetToken(token: string) {
    return await this.usersRepository.findOne({
      where: {
        resetPasswordToken: token,
        resetPasswordExpires: MoreThan(new Date()), // 檢查過期時間必須大於現在
      },
    });
  }

  // 🚀 7. 更新密碼並清除 Token 欄位（在此明確 hash，不再仰賴 entity hook）
  async updatePassword(userId: number, newPassword: string) {
    const user = await this.usersRepository.findOneBy({ id: userId });
    if (!user) throw new NotFoundException('找不到使用者');

    user.password = await bcrypt.hash(newPassword, BCRYPT_ROUNDS);
    user.resetPasswordToken = null;
    user.resetPasswordExpires = null;

    return await this.usersRepository.save(user);
  }

  // ✨ 8. 更新個人資料 (Profile)
  async updateProfile(userId: number, updateUserDto: UpdateUserDto) {
    const user = await this.usersRepository.findOneBy({ id: userId });
    
    if (!user) {
        throw new NotFoundException(`找不到 ID 為 ${userId} 的使用者`);
    }

    if (updateUserDto.nickname !== undefined) {
        user.nickname = updateUserDto.nickname;
    }
    if (updateUserDto.jobTitle !== undefined) {
        user.jobTitle = updateUserDto.jobTitle;
    }
    if (updateUserDto.companyName !== undefined) {
        user.companyName = updateUserDto.companyName;
    }

    return this.usersRepository.save(user);
  }

  // 9. 刪除使用者
  async remove(id: number) {
    const user = await this.findOne(id);
    return await this.usersRepository.remove(user);
  }
}