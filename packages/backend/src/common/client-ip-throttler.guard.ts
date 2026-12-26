import { type ExecutionContext, Injectable } from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';
import { createHash, timingSafeEqual } from 'crypto';
import type { Request } from 'express';
import { isIPv6 } from 'net';
import { readAppEnv } from '../config/env';

@Injectable()
export class ClientIpThrottlerGuard extends ThrottlerGuard {
  private readonly internalApiKey = readAppEnv().internalApiKey;

  /** 只有帶著正確金鑰的前端代理，才採信它轉送的使用者 IP。 */
  protected getTracker(req: Request): Promise<string> {
    const clientIp = this.isFromWeb(req) && req.header('x-client-ip');
    return Promise.resolve(
      network(clientIp || req.ip || req.socket.remoteAddress || 'unknown'),
    );
  }

  /**
   * 前端伺服器抓取跨訪客共用的公開頁面時會明確標示；
   * 若照樣限流，所有訪客會共用同一個額度。只是缺少使用者 IP 不算。
   */
  protected shouldSkip(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<Request>();
    return Promise.resolve(
      req.method === 'GET' &&
        !!req.header('x-shared-fetch') &&
        this.isFromWeb(req),
    );
  }

  private isFromWeb(req: Request): boolean {
    const key = req.header('x-internal-key');
    return (
      !!key && !!this.internalApiKey && safeEqual(key, this.internalApiKey)
    );
  }
}

/** 一個用戶通常拿到整段 IPv6 /64，逐一位址計算等於沒有限流 */
export function network(ip: string): string {
  if (!isIPv6(ip)) return ip;
  const mapped = /^::ffff:([\d.]+)$/i.exec(ip);
  if (mapped) return mapped[1];
  const [head, tail] = ip
    .split('::')
    .map((part) => (part ? part.split(':') : []));
  const groups = tail
    ? [
        ...head,
        ...Array<string>(8 - head.length - tail.length).fill('0'),
        ...tail,
      ]
    : head;
  return groups
    .slice(0, 4)
    .map((group) => parseInt(group, 16).toString(16))
    .join(':');
}

/** 先雜湊成固定長度，比對時間才不會透露金鑰長度 */
function safeEqual(a: string, b: string): boolean {
  const digest = (value: string) => createHash('sha256').update(value).digest();
  return timingSafeEqual(digest(a), digest(b));
}
