// src/auth/get-user.decorator.ts
import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export const GetUser = createParamDecorator(
  (data: unknown, ctx: ExecutionContext) => {
    // 1. 取得 HTTP 請求物件
    const request = ctx.switchToHttp().getRequest();
    
    // 2. 回傳 request 裡的 user 物件
    // (這個 user 是由 Passport 的 JWT Strategy 驗證成功後塞進去的)
    return request.user;
  },
);