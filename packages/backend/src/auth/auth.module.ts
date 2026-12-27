import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { TypeOrmModule } from '@nestjs/typeorm';
import { readAppEnv } from '../config/env';
import { MailModule } from '../mail/mail.module';
import { User } from '../users/user.entity';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { JwtStrategy } from './jwt.strategy';
import { OAuthClientService } from './oauth-client';
import { OAuthController } from './oauth.controller';
import { OAuthService } from './oauth.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([User]),
    JwtModule.registerAsync({
      useFactory: () => ({
        secret: readAppEnv().jwtSecret,
        signOptions: { algorithm: 'HS256', expiresIn: '24h' },
      }),
    }),
    MailModule,
  ],
  controllers: [AuthController, OAuthController],
  providers: [AuthService, JwtStrategy, OAuthClientService, OAuthService],
  exports: [AuthService, OAuthService],
})
export class AuthModule {}
