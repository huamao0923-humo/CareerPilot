// src/users/dto/update-user.dto.ts
import { IsString, IsOptional, Length } from 'class-validator';

// 💡 提示: 我們不使用 PartialType(CreateUserDto)，因為我們只想更新特定的 profile 欄位。
// 並且，我們需要對這些欄位進行嚴格的驗證。

export class UpdateUserDto {
  // 暱稱：可選，但如果有填，長度必須在 2 到 20 個字元之間。
  @IsOptional()
  @IsString({ message: '暱稱必須是字串' })
  @Length(2, 20, { message: '暱稱長度須為 2-20 字元' })
  nickname?: string;

  // 目前職稱：可選，字串。
  @IsOptional()
  @IsString({ message: '職稱必須是字串' })
  jobTitle?: string;

  // 目前公司名稱：可選，字串。
  @IsOptional()
  @IsString({ message: '公司名稱必須是字串' })
  companyName?: string;

  // 💡 如果您想在未來允許用戶修改密碼，可以新增 password 欄位在這裡：
  // @IsOptional()
  // @IsString()
  // @Length(6, 30, { message: '密碼長度須為 6-30 字元' })
  // password?: string;
}