import type {
  AuthResult,
  LoginProvider,
  OAuthResult,
  OAuthStart,
} from '@careerpilot/shared';
import { Body, Controller, Get, HttpCode, Param, Post } from '@nestjs/common';
import { hours, minutes, Throttle } from '@nestjs/throttler';
import { readAppEnv } from '../config/env';
import { OAuthCallbackDto, OAuthCompleteDto } from './dto/oauth.dto';
import { OAuthClientService } from './oauth-client';
import { OAuthService } from './oauth.service';

@Controller('auth/oauth')
export class OAuthController {
  constructor(
    private readonly client: OAuthClientService,
    private readonly oauth: OAuthService,
  ) {}

  @Get()
  providers(): { providers: LoginProvider[] } {
    return { providers: Object.keys(readAppEnv().oauth) as LoginProvider[] };
  }

  @Post('complete')
  @HttpCode(200)
  @Throttle({ default: { limit: 10, ttl: hours(1) } })
  complete(@Body() { ticket, email }: OAuthCompleteDto): Promise<AuthResult> {
    return this.oauth.complete(ticket, email);
  }

  @Post(':provider/start')
  @HttpCode(200)
  @Throttle({ default: { limit: 30, ttl: minutes(5) } })
  start(@Param('provider') provider: string): OAuthStart {
    return this.client.start(provider);
  }

  @Post(':provider/callback')
  @HttpCode(200)
  @Throttle({ default: { limit: 20, ttl: minutes(5) } })
  callback(
    @Param('provider') provider: string,
    @Body() body: OAuthCallbackDto,
  ): Promise<OAuthResult> {
    return this.oauth.signIn(provider, body);
  }
}
