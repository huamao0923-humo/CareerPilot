import type { AdminQaPost } from '@careerpilot/shared';
import type { EntityManager, FindOptionsRelations } from 'typeorm';
import type { QaPost } from './qa-post.entity';

/** toQaPost 需要的關聯 */
export const QA_RELATIONS = {
  role: true,
  parent: true,
} satisfies FindOptionsRelations<QaPost>;

/** 只給作者本人與審核員：包含內部 id 與審核狀態 */
export function toQaPost(
  post: QaPost,
): Omit<AdminQaPost, 'openReports' | 'authorPostCount' | 'authorSuspended'> {
  const role = post.role!;
  return {
    id: post.id,
    kind: post.kind,
    role: { slug: role.slug, name: role.name },
    body: post.body,
    question: post.parent?.body ?? post.practiceQuestion,
    workedInRole: post.workedInRole,
    yearsBand: post.yearsBand,
    status: post.status,
    moderationNote: post.moderationNote,
    createdAt: post.createdAt.toISOString(),
  };
}

/** posts 需載入 QA_RELATIONS；不論幾筆都只多一次查詢 */
export async function toAdminQaPosts(
  manager: EntityManager,
  posts: QaPost[],
): Promise<AdminQaPost[]> {
  if (posts.length === 0) return [];
  const rows = await manager.query<
    Array<
      Pick<
        AdminQaPost,
        'id' | 'openReports' | 'authorPostCount' | 'authorSuspended'
      >
    >
  >(
    `SELECT q.id,
       (SELECT count(*)::int FROM content_reports r
         WHERE r."qaPostId" = q.id AND r.status = 'OPEN') AS "openReports",
       u."qaPostCount" AS "authorPostCount",
       u."suspendedAt" IS NOT NULL AS "authorSuspended"
     FROM qa_posts q JOIN users u ON u.id = q."userId"
     WHERE q.id = ANY($1)`,
    [posts.map(({ id }) => id)],
  );
  const counts = new Map(rows.map((row) => [row.id, row]));
  return posts.map((post) => ({
    ...toQaPost(post),
    openReports: counts.get(post.id)?.openReports ?? 0,
    authorPostCount: counts.get(post.id)?.authorPostCount ?? 0,
    authorSuspended: counts.get(post.id)?.authorSuspended ?? false,
  }));
}
