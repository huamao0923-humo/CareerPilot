import { ExtractJwt, Strategy } from 'passport-jwt';
import { PassportStrategy } from '@nestjs/passport';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(config: ConfigService) {
    const secret = config.get<string>('JWT_SECRET');
    if (!secret) {
      throw new Error('JWT_SECRET environment variable is not set');
    }
    super({
      // 從 Request Header 的 Authorization: Bearer <token> 取得 token
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: secret,
    });
  }

  async validate(payload: any) {
    // payload 是解密後的 token 內容
    return { 
      // 🔴 修正前： userId: payload.sub 
      // 🟢 修正後： 必須叫 id，因為 User Entity 的主鍵是 id
      id: payload.sub, 
      
      email: payload.email,
      // 建議順便把 nickname 也帶上，之後顯示作者名會用到
      // nickname: payload.nickname 
    };
  }
}