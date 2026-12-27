import type {
  LoginProvider,
  OAuthCallbackInput,
  OAuthStart,
} from '@careerpilot/shared';
import {
  BadGatewayException,
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { createHash, randomBytes } from 'crypto';
import { type OAuthClient, readAppEnv } from '../config/env';

const PROVIDERS: Record<
  LoginProvider,
  {
    authorizeUrl: string;
    tokenUrl: string;
    issuers: string[];
    params: Record<string, string>;
  }
> = {
  google: {
    authorizeUrl: 'https://accounts.google.com/o/oauth2/v2/auth',
    tokenUrl: 'https://oauth2.googleapis.com/token',
    issuers: ['https://accounts.google.com', 'accounts.google.com'],
    params: { scope: 'openid email', prompt: 'select_account' },
  },
  line: {
    authorizeUrl: 'https://access.line.me/oauth2/v2.1/authorize',
    tokenUrl: 'https://api.line.me/oauth2/v2.1/token',
    issuers: ['https://access.line.me'],
    // 取得 Email 需另外向 LINE 申請權限，所以只要識別碼，Email 由使用者自己填
    params: { scope: 'openid' },
  },
};

export interface ExternalIdentity {
  provider: LoginProvider;
  subject: string;
  /** 對方驗證過的 Email */
  email: string | null;
  /** 對方就是這個信箱的服務商，現在仍能保證是本人；否則只代表當初驗證過 */
  ownsEmail: boolean;
}

const failed = () => new BadRequestException('登入沒有完成，請再試一次');

/** OpenID Connect 授權碼流程（PKCE）。只跟 Google 與 LINE 的固定網址溝通 */
@Injectable()
export class OAuthClientService {
  private readonly logger = new Logger(OAuthClientService.name);

  start(provider: string): OAuthStart {
    const { name, client } = configured(provider);
    const [state, nonce, codeVerifier] = Array.from({ length: 3 }, () =>
      randomBytes(32).toString('base64url'),
    );
    const { authorizeUrl, params } = PROVIDERS[name];
    const query = new URLSearchParams({
      response_type: 'code',
      client_id: client.id,
      redirect_uri: redirectUri(name),
      state,
      nonce,
      code_challenge: createHash('sha256')
        .update(codeVerifier)
        .digest('base64url'),
      code_challenge_method: 'S256',
      ...params,
    });
    return {
      url: `${authorizeUrl}?${query.toString()}`,
      state,
      nonce,
      codeVerifier,
    };
  }

  async exchange(
    provider: string,
    { code, nonce, codeVerifier }: OAuthCallbackInput,
  ): Promise<ExternalIdentity> {
    const { name, client } = configured(provider);
    const idToken = await this.requestIdToken(name, {
      grant_type: 'authorization_code',
      code,
      redirect_uri: redirectUri(name),
      client_id: client.id,
      client_secret: client.secret,
      code_verifier: codeVerifier,
    });
    const claims = decodeClaims(idToken);
    // id_token 是直接經 TLS 從對方取得，OpenID Connect Core 3.1.3.7 允許不驗簽章
    if (
      !PROVIDERS[name].issuers.includes(claims.iss as string) ||
      claims.aud !== client.id ||
      claims.nonce !== nonce ||
      typeof claims.exp !== 'number' ||
      claims.exp * 1000 <= Date.now() ||
      typeof claims.sub !== 'string' ||
      !claims.sub ||
      claims.sub.length > 255
    ) {
      this.logger.warn(`${name} 登入的 id_token 不符`);
      throw failed();
    }
    return { provider: name, subject: claims.sub, ...readEmail(name, claims) };
  }

  /** 日誌只記狀態碼與錯誤代碼，不記授權碼與 token */
  private async requestIdToken(
    provider: LoginProvider,
    body: Record<string, string>,
  ): Promise<string> {
    let status: number;
    let result: Record<string, unknown>;
    try {
      const response = await fetch(PROVIDERS[provider].tokenUrl, {
        method: 'POST',
        body: new URLSearchParams(body),
        redirect: 'error',
        signal: AbortSignal.timeout(8_000),
      });
      status = response.status;
      result = (await response.json()) as Record<string, unknown>;
    } catch (error) {
      this.logger.error(
        `${provider} 登入連線失敗：${error instanceof Error ? error.name : 'Unknown'}`,
      );
      throw new BadGatewayException('目前連不上登入服務，請稍後再試');
    }
    if (status !== 200 || typeof result?.id_token !== 'string') {
      const reason =
        typeof result?.error === 'string' ? result.error.slice(0, 50) : '';
      this.logger.warn(`${provider} 登入失敗：HTTP ${status} ${reason}`);
      throw failed();
    }
    return result.id_token;
  }
}

function configured(provider: string): {
  name: LoginProvider;
  client: OAuthClient;
} {
  const entry = Object.entries(readAppEnv().oauth).find(
    ([name]) => name === provider,
  );
  if (!entry) throw new NotFoundException('沒有提供這種登入方式');
  return { name: entry[0] as LoginProvider, client: entry[1] };
}

function redirectUri(provider: LoginProvider): string {
  return `${readAppEnv().webUrl}/api/auth/oauth/${provider}/callback`;
}

function decodeClaims(idToken: string): Record<string, unknown> {
  try {
    const claims: unknown = JSON.parse(
      Buffer.from(idToken.split('.')[1], 'base64url').toString('utf8'),
    );
    if (claims && typeof claims === 'object') {
      return claims as Record<string, unknown>;
    }
  } catch {
    // 不附上原始錯誤：內容可能帶出 token
  }
  throw failed();
}

function readEmail(
  provider: LoginProvider,
  { email, email_verified: verified, hd }: Record<string, unknown>,
): Pick<ExternalIdentity, 'email' | 'ownsEmail'> {
  if (
    provider !== 'google' ||
    typeof email !== 'string' ||
    // Google 的文件寫 true，也可能是字串 "true"
    (verified !== true && verified !== 'true') ||
    email.length > 254
  ) {
    return { email: null, ownsEmail: false };
  }
  const address = email.toLowerCase();
  return {
    email: address,
    ownsEmail:
      address.endsWith('@gmail.com') || (typeof hd === 'string' && hd !== ''),
  };
}
