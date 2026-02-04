// src/auth/optional-jwt-auth.guard.ts
import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class OptionalJwtAuthGuard extends AuthGuard('jwt') {
  // 覆寫 handleRequest：如果發生錯誤或沒有 user，直接回傳 null，不要丟出 401 錯誤
  handleRequest(err, user, info) {
    if (err || !user) {
      return null;
    }
    return user;
  }
}