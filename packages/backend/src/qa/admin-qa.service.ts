import type {
  AdminQaPost,
  Paginated,
  QaAction,
  SubmissionStatus,
} from '@careerpilot/shared';
import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { DataSource } from 'typeorm';
import { paginate } from '../common/query.dto';
import { ModerationLog } from '../moderation/moderation-log.entity';
import type { AdminQaQuery } from './qa.dto';
import { QaPost } from './qa-post.entity';
import { QA_RELATIONS, toAdminQaPosts } from './to-qa-post';

const ACTIONS: Record<
  QaAction['action'],
  { from: SubmissionStatus; to: SubmissionStatus; noteRequired?: true }
> = {
  APPROVE: { from: 'PENDING', to: 'PUBLISHED' },
  REJECT: { from: 'PENDING', to: 'REJECTED', noteRequired: true },
  HIDE: { from: 'PUBLISHED', to: 'HIDDEN', noteRequired: true },
  RESTORE: { from: 'HIDDEN', to: 'PUBLISHED' },
};

@Injectable()
export class AdminQaService {
  constructor(private readonly db: DataSource) {}

  /** userId：只列這位會員寫的，僅供最高管理員使用 */
  async list(
    query: AdminQaQuery,
    userId?: number,
  ): Promise<Paginated<AdminQaPost>> {
    const [posts, total] = await this.db.getRepository(QaPost).findAndCount({
      where: { status: query.status, kind: query.kind, userId },
      relations: QA_RELATIONS,
      // 待審的先到先審，其他先看最近的
      order: { id: query.status === 'PENDING' ? 'ASC' : 'DESC' },
      take: query.limit,
      skip: (query.page - 1) * query.limit,
    });
    return paginate(await toAdminQaPosts(this.db.manager, posts), total, query);
  }

  act(
    moderatorId: number,
    id: number,
    action: QaAction['action'],
    note: string | null,
  ): Promise<AdminQaPost> {
    const { from, to, noteRequired } = ACTIONS[action];
    if (noteRequired && !note) {
      throw new BadRequestException(['這個動作需要填寫說明']);
    }
    return this.db.transaction(async (manager) => {
      // 鎖住這一則：同時審核時，後到的請求會看到已更新的狀態
      const post = await manager.findOne(QaPost, {
        where: { id },
        lock: { mode: 'pessimistic_write' },
      });
      if (!post) throw new NotFoundException('找不到這則內容');
      if (post.status !== from) {
        throw new ConflictException(
          '這則內容目前的狀態不能執行這個動作，請重新整理',
        );
      }
      await manager.update(QaPost, id, {
        status: to,
        moderationNote: noteRequired ? note : null,
        // 恢復時保留原本的公開時間
        publishedAt: action === 'APPROVE' ? new Date() : post.publishedAt,
      });
      await manager.insert(ModerationLog, {
        qaPostId: id,
        moderatorId,
        action,
        note,
      });
      const updated = await manager.findOneOrFail(QaPost, {
        where: { id },
        relations: QA_RELATIONS,
      });
      const [result] = await toAdminQaPosts(manager, [updated]);
      return result;
    });
  }
}
