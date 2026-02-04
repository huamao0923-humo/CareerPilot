import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { UsersModule } from '../users/users.module';
import { JwtStrategy } from './jwt.strategy'; // <--- 1. 必須引入這個檔案 (假設你已經建立了)

@Module({
  imports: [
    UsersModule,
    // 2. 建議在這裡明確指定預設策略為 jwt
    PassportModule.register({ defaultStrategy: 'jwt' }), 
    JwtModule.register({
      secret: 'SECRET_KEY',
      signOptions: { expiresIn: '24h' },
    }),
  ],
  controllers: [AuthController],
  providers: [
    AuthService, 
    JwtStrategy, // <--- 3. 關鍵修正！這裡一定要加入 JwtStrategy
  ],
  exports: [AuthService, PassportModule] // 建議匯出，讓其他模組也能用 AuthGuard
})
export class AuthModule {}