import type {
  AdminEditorialItem,
  EditorialAction,
  EditorialContent,
  EditorialStatus,
  Paginated,
} from '@careerpilot/shared';
import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { DataSource, type EntityManager, In } from 'typeorm';
import { paginate } from '../common/query.dto';
import { ModerationLog } from '../moderation/moderation-log.entity';
import { JobRole } from '../roles/job-role.entity';
import type { AdminEditorialQuery, EditorialActionDto } from './editorial.dto';
import { EditorialItem } from './editorial-item.entity';

const RELATIONS = { company: true, reviewedBy: true };

const NEXT_STATUS: Record<EditorialAction['action'], EditorialStatus> = {
  APPROVE: 'PUBLISHED',
  WITHDRAW: 'WITHDRAWN',
};

@Injectable()
export class AdminEditorialService {
  constructor(private readonly db: DataSource) {}

  async list(
    query: AdminEditorialQuery,
  ): Promise<Paginated<AdminEditorialItem>> {
    const [items, total] = await this.db
      .getRepository(EditorialItem)
      .findAndCount({
        where: { status: query.status, kind: query.kind },
        relations: RELATIONS,
        // 待審的依匯入順序，其他先看最近審核的
        order:
          query.status === 'PENDING'
            ? { id: 'ASC' }
            : { reviewedAt: 'DESC', id: 'DESC' },
        take: query.limit,
        skip: (query.page - 1) * query.limit,
      });
    return paginate(await toAdminItems(this.db.manager, items), total, query);
  }

  act(
    moderatorId: number,
    id: number,
    { action, contentHash, status: seen, note: rawNote }: EditorialActionDto,
  ): Promise<AdminEditorialItem> {
    const note = rawNote || null;
    if (action === 'WITHDRAW' && !note) {
      throw new BadRequestException(['這個動作需要填寫說明']);
    }
    return this.db.transaction(async (manager) => {
      // 鎖住這一筆：同時審核或匯入時，後到的會看到已更新的內容與狀態
      const item = await manager.findOne(EditorialItem, {
        where: { id },
        lock: { mode: 'pessimistic_write' },
      });
      if (!item) throw new NotFoundException('找不到這筆內容');
      if (item.contentHash !== contentHash || item.status !== seen) {
        throw new ConflictException(
          '這筆內容或狀態已經更新，請重新整理後再審核',
        );
      }
      const status = NEXT_STATUS[action];
      if (item.status === status) {
        throw new ConflictException(
          '這筆內容目前的狀態不能執行這個動作，請重新整理',
        );
      }

      await manager.update(EditorialItem, id, {
        status,
        note,
        reviewedAt: new Date(),
        reviewedByUserId: moderatorId,
      });
      await manager.insert(ModerationLog, {
        editorialItemId: id,
        moderatorId,
        action,
        note,
      });

      const updated = await manager.findOneOrFail(EditorialItem, {
        where: { id },
        relations: RELATIONS,
      });
      const [result] = await toAdminItems(manager, [updated]);
      return result;
    });
  }
}

/** items 需載入 RELATIONS；不論幾筆都只多一次查詢 */
async function toAdminItems(
  manager: EntityManager,
  items: EditorialItem[],
): Promise<AdminEditorialItem[]> {
  const roles = await manager.find(JobRole, {
    select: { slug: true, name: true },
    where: { slug: In(items.flatMap(({ roleSlugs }) => roleSlugs)) },
  });
  const names = new Map(roles.map(({ slug, name }) => [slug, name]));
  return items.map((item) => ({
    ...({ kind: item.kind, payload: item.payload } as EditorialContent),
    id: item.id,
    status: item.status,
    company: item.company
      ? { id: item.company.id, name: item.company.name }
      : null,
    roles: item.roleSlugs.map((slug) => ({
      slug,
      name: names.get(slug) ?? slug,
    })),
    contentHash: item.contentHash,
    reviewedAt: item.reviewedAt?.toISOString() ?? null,
    reviewedBy: item.reviewedBy?.nickname ?? null,
    note: item.note,
  }));
}
