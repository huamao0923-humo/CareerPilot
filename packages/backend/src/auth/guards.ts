import {
  type CanActivate,
  type ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import type { Request } from 'express';
import { isAdmin, isStaff } from '../users/is-staff';
import type { User } from '../users/user.entity';

/** 查詢使用者時的資料庫錯誤不能當成「未登入」 */
function rethrowUnexpected(error: unknown): void {
  if (error instanceof Error && !(error instanceof UnauthorizedException)) {
    throw error;
  }
}

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  handleRequest<TUser>(error: unknown, user: TUser | false): TUser {
    rethrowUnexpected(error);
    if (!user) throw new UnauthorizedException('請先登入');
    return user;
  }
}

/** 公開端點使用：沒有登入或登入已失效時 request.user 為 null */
@Injectable()
export class OptionalJwtAuthGuard extends AuthGuard('jwt') {
  handleRequest<TUser>(error: unknown, user: TUser | false): TUser {
    rethrowUnexpected(error);
    return (user || null) as TUser;
  }
}

/** 審核員以上。必須排在 JwtAuthGuard 之後：@UseGuards(JwtAuthGuard, ModeratorGuard) */
@Injectable()
export class ModeratorGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const { user } = context.switchToHttp().getRequest<Request>();
    if (!isStaff(user as User | undefined)) {
      throw new ForbiddenException('沒有權限');
    }
    return true;
  }
}

/** 管理員以上。同樣必須排在 JwtAuthGuard 之後 */
@Injectable()
export class AdminGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const { user } = context.switchToHttp().getRequest<Request>();
    if (!isAdmin(user as User | undefined)) {
      throw new ForbiddenException('沒有權限');
    }
    return true;
  }
}

/** 只有最高管理員。同樣必須排在 JwtAuthGuard 之後 */
@Injectable()
export class OwnerGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const { user } = context.switchToHttp().getRequest<Request>();
    if ((user as User | undefined)?.role !== 'OWNER') {
      throw new ForbiddenException('沒有權限');
    }
    return true;
  }
}
