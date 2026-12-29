import type {
  AdminReport,
  AdminSubmission,
  ModerationAction,
  Paginated,
  SubmissionStatus,
} from '@careerpilot/shared';
import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { DataSource, type EntityManager, In } from 'typeorm';
import { openAccessUntil } from '../common/open-access';
import { paginate } from '../common/query.dto';
import { activateCompanies } from '../companies/pending-companies';
import { MailService } from '../mail/mail.service';
import { Submission } from '../submissions/submission.entity';
import { PUBLIC_QA_POSTS } from '../qa/public-qa-posts';
import { QaPost } from '../qa/qa-post.entity';
import { QA_RELATIONS, toAdminQaPosts } from '../qa/to-qa-post';
import {
  SUBMISSION_RELATIONS,
  toMySubmission,
} from '../submissions/to-my-submission';
import { ContentReport } from './content-report.entity';
import type {
  AdminReportsQuery,
  AdminSubmissionsQuery,
  CreateReportDto,
} from './moderation.dto';
import { ModerationLog } from './moderation-log.entity';

const NOT_REJECTED: SubmissionStatus[] = ['PENDING', 'PUBLISHED', 'HIDDEN'];

/** 每個動作可以從哪些狀態執行；沒有列出的一律拒絕 */
const ACTIONS: Record<
  ModerationAction['action'],
  { from: SubmissionStatus[]; noteRequired?: true }
> = {
  APPROVE: { from: ['PENDING'] },
  REJECT: { from: ['PENDING'], noteRequired: true },
  HIDE: { from: ['PUBLISHED'], noteRequired: true },
  RESTORE: { from: ['HIDDEN'] },
  MARK_DISPUTED: { from: NOT_REJECTED, noteRequired: true },
  CLEAR_DISPUTED: { from: NOT_REJECTED },
  REQUEST_CONFIRMATION: { from: NOT_REJECTED, noteRequired: true },
};

@Injectable()
export class ModerationService {
  private readonly logger = new Logger(ModerationService.name);

  constructor(
    private readonly db: DataSource,
    private readonly mail: MailService,
  ) {}

  /** 不存在、未公開、類型不符都回同樣的 404 */
  async createReport(input: CreateReportDto): Promise<void> {
    const isQa =
      input.targetType === 'QUESTION' || input.targetType === 'ANSWER';
    const table =
      input.targetType === 'INTERVIEW' ? 'interview_reports' : 'salary_reports';
    const created = await this.db.query<unknown[]>(
      isQa
        ? `INSERT INTO content_reports ("qaPostId", "targetType", reason, detail, "contactEmail")
           SELECT q.id, q.kind, $3, $4, $5
           ${PUBLIC_QA_POSTS} AND q."publicId" = $1 AND q.kind = $2
           RETURNING id`
        : `INSERT INTO content_reports ("submissionId", "targetType", reason, detail, "contactEmail")
           SELECT s.id, $2, $3, $4, $5
           FROM ${table} r
           JOIN submissions s ON s.id = r."submissionId"
           WHERE r."publicId" = $1 AND s.status = 'PUBLISHED'
             ${input.targetType === 'SALARY' ? 'AND r."visibleFrom" <= now()' : ''}
           RETURNING id`,
      [
        input.publicId,
        input.targetType,
        input.reason,
        input.detail,
        input.contactEmail ?? null,
      ],
    );
    if (created.length === 0) throw new NotFoundException('找不到這則內容');
  }

  /** userId：只列這位會員寫的，僅供最高管理員使用 */
  async listSubmissions(
    query: AdminSubmissionsQuery,
    userId?: number,
  ): Promise<Paginated<AdminSubmission>> {
    const [submissions, total] = await this.db
      .getRepository(Submission)
      .findAndCount({
        where: { status: query.status, userId },
        relations: SUBMISSION_RELATIONS,
        // 待審的先到先審，其他先看最近的
        order: { id: query.status === 'PENDING' ? 'ASC' : 'DESC' },
        take: query.limit,
        skip: (query.page - 1) * query.limit,
      });
    return paginate(
      await toAdminSubmissions(this.db.manager, submissions),
      total,
      query,
    );
  }

  async act(
    moderatorId: number,
    id: number,
    action: ModerationAction['action'],
    note: string | null,
  ): Promise<AdminSubmission> {
    if (ACTIONS[action].noteRequired && !note) {
      throw new BadRequestException(['這個動作需要填寫說明']);
    }
    const { author, result } = await this.db.transaction(async (manager) => {
      // 鎖住這篇投稿：同時審核時，後到的請求會看到已更新的狀態
      const submission = await manager.findOne(Submission, {
        where: { id },
        lock: { mode: 'pessimistic_write' },
      });
      if (!submission) throw new NotFoundException('找不到這篇投稿');
      assertAllowed(submission, action);

      await this.apply(manager, submission, action, note);
      await manager.insert(ModerationLog, {
        submissionId: id,
        moderatorId,
        action,
        note,
      });

      const updated = await manager.findOneOrFail(Submission, {
        where: { id },
        relations: { ...SUBMISSION_RELATIONS, user: true },
      });
      const [result] = await toAdminSubmissions(manager, [updated]);
      return { author: updated.user!, result };
    });

    if (action === 'REQUEST_CONFIRMATION') {
      // 不等待寄信：信寄不出去時，作者仍可在 /profile 看到確認要求
      this.mail
        .sendConfirmationRequest(author.email, author.nickname, note!)
        .catch((error: unknown) => {
          this.logger.error(
            `確認信寄送失敗：${error instanceof Error ? error.name : 'Unknown'}`,
          );
        });
    }
    return result;
  }

  async listReports(query: AdminReportsQuery): Promise<Paginated<AdminReport>> {
    const [reports, total] = await this.db
      .getRepository(ContentReport)
      .findAndCount({
        where: { status: query.status },
        order: { id: query.status === 'OPEN' ? 'ASC' : 'DESC' },
        take: query.limit,
        skip: (query.page - 1) * query.limit,
      });
    return paginate(
      await toAdminReports(this.db.manager, reports),
      total,
      query,
    );
  }

  resolveReport(
    moderatorId: number,
    id: number,
    resolution: string,
  ): Promise<AdminReport> {
    return this.db.transaction(async (manager) => {
      // 刪除內容時會先鎖內容、再刪檢舉；這裡用同樣的順序，避免互相等待
      const target = await manager.findOneBy(ContentReport, { id });
      await manager.query(
        `SELECT 1 FROM ${target?.qaPostId ? 'qa_posts' : 'submissions'} WHERE id = $1 FOR KEY SHARE`,
        [target?.qaPostId ?? target?.submissionId],
      );
      const { affected } = await manager.update(
        ContentReport,
        { id, status: 'OPEN' },
        {
          status: 'RESOLVED',
          resolution,
          resolvedByUserId: moderatorId,
          resolvedAt: new Date(),
        },
      );
      const report = await manager.findOneBy(ContentReport, { id });
      if (!report) throw new NotFoundException('找不到這件檢舉');
      if (!affected) throw new ConflictException('這件檢舉已經結案');
      await manager.insert(ModerationLog, {
        submissionId: report.submissionId,
        qaPostId: report.qaPostId,
        moderatorId,
        action: 'RESOLVE_REPORT',
        note: resolution,
      });
      const [result] = await toAdminReports(manager, [report]);
      return result;
    });
  }

  private async apply(
    manager: EntityManager,
    submission: Submission,
    action: ModerationAction['action'],
    note: string | null,
  ): Promise<void> {
    const update = (values: Partial<Submission>) =>
      manager.update(Submission, submission.id, values);
    const now = new Date();

    switch (action) {
      case 'APPROVE':
        await update({
          status: 'PUBLISHED',
          publishedAt: now,
          accessGrantedAt: now,
          moderationNote: null,
        });
        await scheduleSalary(manager, submission.id);
        await activateCompanies(manager, [submission.companyId]);
        // accessGrantedAt 保證每篇只給一次；greatest 會略過 null。
        // 免費開放期間人人可看全文，所以天數從開放結束後才起算
        if (!submission.accessGrantedAt) {
          await manager.query(
            `UPDATE users
             SET "accessUntil" =
               greatest(now(), "accessUntil", $2::timestamptz) + interval '14 days'
             WHERE id = $1`,
            [submission.userId, openAccessUntil()],
          );
        }
        return;
      case 'REJECT':
        await update({ status: 'REJECTED', moderationNote: note });
        return;
      case 'HIDE':
        await update({ status: 'HIDDEN', moderationNote: note });
        return;
      case 'RESTORE':
        // 保留原本的 publishedAt，恢復不算重新發布
        await update({ status: 'PUBLISHED', moderationNote: null });
        await scheduleSalary(manager, submission.id);
        return;
      case 'MARK_DISPUTED':
        await update({ disputed: true });
        return;
      case 'CLEAR_DISPUTED':
        await update({ disputed: false });
        return;
      case 'REQUEST_CONFIRMATION':
        await update({ confirmationRequestedAt: now, authorConfirmedAt: null });
    }
  }
}

/** 同時含面試的投稿，薪資隨機延後 1–7 天公開；其他立即公開 */
async function scheduleSalary(
  manager: EntityManager,
  submissionId: number,
): Promise<void> {
  await manager.query(
    `UPDATE salary_reports SET "visibleFrom" = now() + CASE
       WHEN EXISTS (SELECT 1 FROM interview_reports WHERE "submissionId" = $1)
       THEN (1 + 6 * random()) * interval '1 day'
       ELSE interval '0'
     END
     WHERE "submissionId" = $1`,
    [submissionId],
  );
}

function assertAllowed(
  { status, disputed }: Submission,
  action: ModerationAction['action'],
): void {
  if (
    !ACTIONS[action].from.includes(status) ||
    (action === 'MARK_DISPUTED' && disputed) ||
    (action === 'CLEAR_DISPUTED' && !disputed)
  ) {
    throw new ConflictException('投稿目前的狀態不能執行這個動作，請重新整理');
  }
}

/** submissions 需載入 SUBMISSION_RELATIONS；不論幾篇都只多兩次查詢 */
async function toAdminSubmissions(
  manager: EntityManager,
  submissions: Submission[],
): Promise<AdminSubmission[]> {
  if (submissions.length === 0) return [];
  const reports = await manager.query<Array<{ id: number; count: number }>>(
    `SELECT "submissionId" AS id, count(*)::int AS count FROM content_reports
     WHERE status = 'OPEN' AND "submissionId" = ANY($1) GROUP BY "submissionId"`,
    [submissions.map(({ id }) => id)],
  );
  const openReports = new Map(reports.map(({ id, count }) => [id, count]));
  const authors = await manager.query<
    Array<{ id: number; count: number; suspended: boolean }>
  >(
    `SELECT id, "submissionCount" AS count, "suspendedAt" IS NOT NULL AS suspended
     FROM users WHERE id = ANY($1)`,
    [submissions.map(({ userId }) => userId)],
  );
  const byAuthor = new Map(authors.map((author) => [author.id, author]));
  return submissions.map((submission) => ({
    ...toMySubmission(submission),
    isNewCompany: submission.company!.status === 'PENDING',
    city: submission.city,
    authorConfirmedAt: submission.authorConfirmedAt?.toISOString() ?? null,
    openReports: openReports.get(submission.id) ?? 0,
    authorSubmissionCount: byAuthor.get(submission.userId)?.count ?? 0,
    authorSuspended: byAuthor.get(submission.userId)?.suspended ?? false,
  }));
}

async function toAdminReports(
  manager: EntityManager,
  reports: ContentReport[],
): Promise<AdminReport[]> {
  const submissions = await manager.find(Submission, {
    where: { id: In(reports.flatMap((report) => report.submissionId ?? [])) },
    relations: SUBMISSION_RELATIONS,
  });
  const posts = await manager.find(QaPost, {
    where: { id: In(reports.flatMap((report) => report.qaPostId ?? [])) },
    relations: QA_RELATIONS,
  });
  const postById = new Map(
    (await toAdminQaPosts(manager, posts)).map((post) => [post.id, post]),
  );
  const byId = new Map(
    (await toAdminSubmissions(manager, submissions)).map((submission) => [
      submission.id,
      submission,
    ]),
  );
  return reports.flatMap((report) => {
    const submission =
      (report.submissionId && byId.get(report.submissionId)) || null;
    const qaPost = (report.qaPostId && postById.get(report.qaPostId)) || null;
    // 查詢期間被檢舉的內容剛好被刪除，檢舉也會一併刪除
    if (!submission && !qaPost) return [];
    return {
      id: report.id,
      targetType: report.targetType,
      reason: report.reason,
      detail: report.detail,
      contactEmail: report.contactEmail,
      status: report.status,
      resolution: report.resolution,
      createdAt: report.createdAt.toISOString(),
      submission,
      qaPost,
    };
  });
}
