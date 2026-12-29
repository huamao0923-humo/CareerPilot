import type {
  MyQaPost,
  QaAnswer,
  QaQuestion,
  RoleQa,
} from '@careerpilot/shared';
import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { DataSource, type EntityManager } from 'typeorm';
import { type PageQuery, paginate } from '../common/query.dto';
import { EditorialService } from '../editorial/editorial.service';
import { JobRole } from '../roles/job-role.entity';
import { User } from '../users/user.entity';
import { dailyQuestionLimit } from './daily-question-limit';
import { PUBLIC_QA_POSTS } from './public-qa-posts';
import type { CreateAnswerDto } from './qa.dto';
import { QaPost } from './qa-post.entity';
import { QA_RELATIONS, toQaPost } from './to-qa-post';

const MAX_PENDING_QUESTIONS = 3;
const MAX_PENDING_ANSWERS = 10;

const PUBLISHED_MONTH = `to_char(q."publishedAt" AT TIME ZONE 'Asia/Taipei', 'YYYY-MM')`;
/** 新的在前；同月份依亂數 publicId，不透露公開的先後 */
const ORDER = `ORDER BY "publishedMonth" DESC, q."publicId"`;

/** 公開頁與本人的問答。審核在 AdminQaService。 */
@Injectable()
export class QaService {
  constructor(
    private readonly db: DataSource,
    private readonly editorial: EditorialService,
  ) {}

  async forRole(slug: string, query: PageQuery): Promise<RoleQa> {
    const role = await this.role(slug);
    const [questions, [{ total }], answers, { prep }, acceptingQuestions] =
      await Promise.all([
        this.db.query<Array<Omit<QaQuestion, 'answers'> & { id: number }>>(
          `SELECT q.id, q."publicId", q.body, ${PUBLISHED_MONTH} AS "publishedMonth"
           ${PUBLIC_QA_POSTS} AND q."roleId" = $1 AND q.kind = 'QUESTION'
           ${ORDER} LIMIT $2 OFFSET $3`,
          [role.id, query.limit, (query.page - 1) * query.limit],
        ),
        this.db.query<[{ total: number }]>(
          `SELECT count(*)::int AS total
           ${PUBLIC_QA_POSTS} AND q."roleId" = $1 AND q.kind = 'QUESTION'`,
          [role.id],
        ),
        this.db.query<
          Array<QaAnswer & Pick<QaPost, 'parentId' | 'practiceQuestion'>>
        >(
          `SELECT q."parentId", q."practiceQuestion", q."publicId", q.body,
             q."workedInRole", q."yearsBand", ${PUBLISHED_MONTH} AS "publishedMonth"
           ${PUBLIC_QA_POSTS} AND q."roleId" = $1 AND q.kind = 'ANSWER'
           ${ORDER}`,
          [role.id],
        ),
        this.editorial.forRole(slug),
        isAcceptingQuestions(this.db.manager),
      ]);
    const answersTo = (
      matches: (answer: (typeof answers)[number]) => boolean,
    ): QaAnswer[] =>
      answers
        .filter(matches)
        .map(({ publicId, body, workedInRole, yearsBand, publishedMonth }) => ({
          publicId,
          body,
          workedInRole,
          yearsBand,
          publishedMonth,
        }));
    return {
      practice: (prep?.questions ?? [])
        .map(({ question }) => ({
          question,
          answers: answersTo((answer) => answer.practiceQuestion === question),
        }))
        .filter((item) => item.answers.length > 0),
      questions: paginate(
        questions.map(({ id, publicId, body, publishedMonth }) => ({
          publicId,
          body,
          publishedMonth,
          answers: answersTo(({ parentId }) => parentId === id),
        })),
        total,
        query,
      ),
      acceptingQuestions,
    };
  }

  async createQuestion(
    userId: number,
    slug: string,
    body: string,
  ): Promise<MyQaPost> {
    const role = await this.role(slug);
    return this.db.transaction(async (manager) => {
      // 收件上限是全站共用，逐一處理才不會同時超收
      await manager.query(
        `SELECT pg_advisory_xact_lock(hashtext('qa-questions'))`,
      );
      if (!(await isAcceptingQuestions(manager))) {
        throw new ConflictException('提問已達收件上限，目前暫停收新的提問');
      }
      const values = { userId, kind: 'QUESTION' as const };
      await assertPendingBelow(manager, values, MAX_PENDING_QUESTIONS);
      return insert(manager, { ...values, roleId: role.id, body });
    });
  }

  async createAnswer(
    userId: number,
    slug: string,
    {
      questionId,
      practiceQuestion,
      body,
      workedInRole,
      yearsBand,
    }: CreateAnswerDto,
  ): Promise<MyQaPost> {
    if (!questionId === !practiceQuestion) {
      throw new BadRequestException(['請選擇一則提問或一題練習題']);
    }
    if (yearsBand && !workedInRole) {
      throw new BadRequestException(['擔任過這個職稱才能填寫年資']);
    }
    const role = await this.role(slug);
    if (practiceQuestion) {
      const { prep } = await this.editorial.forRole(slug);
      if (
        !prep?.questions.some(({ question }) => question === practiceQuestion)
      ) {
        throw new BadRequestException(['這一題已經更新或下架，請重新整理']);
      }
    }
    return this.db.transaction(async (manager) => {
      // 鎖住使用者，同時送出多則也不會超過上限
      await manager.findOneOrFail(User, {
        select: { id: true },
        where: { id: userId },
        lock: { mode: 'for_no_key_update' },
      });
      const values = { userId, kind: 'ANSWER' as const };
      await assertPendingBelow(manager, values, MAX_PENDING_ANSWERS);
      return insert(manager, {
        ...values,
        roleId: role.id,
        body,
        parentId: questionId
          ? await findPublishedQuestion(manager, role.id, questionId)
          : null,
        practiceQuestion: practiceQuestion || null,
        workedInRole,
        yearsBand: yearsBand || null,
      });
    });
  }

  async listMine(userId: number): Promise<MyQaPost[]> {
    const posts = await this.db.getRepository(QaPost).find({
      where: { userId },
      relations: QA_RELATIONS,
      order: { id: 'DESC' },
    });
    const rows = await this.db.query<Array<{ id: number; count: number }>>(
      `SELECT "parentId" AS id, count(*)::int AS count FROM qa_posts
       WHERE "parentId" = ANY($1) AND "userId" <> $2 AND status = 'PUBLISHED'
       GROUP BY "parentId"`,
      [posts.map(({ id }) => id), userId],
    );
    const counts = new Map(rows.map(({ id, count }) => [id, count]));
    return posts.map((post) => ({
      ...toQaPost(post),
      answersByOthers: counts.get(post.id) ?? 0,
    }));
  }

  /** 提問底下的回答由外鍵一併刪除 */
  async remove(userId: number, id: number): Promise<void> {
    const { affected } = await this.db
      .getRepository(QaPost)
      .delete({ id, userId });
    if (!affected) throw new NotFoundException('找不到這則內容');
  }

  private async role(slug: string): Promise<JobRole> {
    // slug 只含英數與連字號，先擋掉 PostgreSQL 無法接受的字元
    const role = /^[a-z0-9-]+$/.test(slug)
      ? await this.db.getRepository(JobRole).findOneBy({ slug })
      : null;
    if (!role) throw new NotFoundException('找不到這個職稱');
    return role;
  }
}

/** 台灣時間當天的提問數或待審提問數，任一達到上限就暫停 */
async function isAcceptingQuestions(manager: EntityManager): Promise<boolean> {
  const [{ today, pending }] = await manager.query<
    [{ today: number; pending: number }]
  >(
    `SELECT
       (count(*) FILTER (WHERE "createdAt" >=
         date_trunc('day', now() AT TIME ZONE 'Asia/Taipei') AT TIME ZONE 'Asia/Taipei'))::int AS today,
       (count(*) FILTER (WHERE status = 'PENDING'))::int AS pending
     FROM qa_posts WHERE kind = 'QUESTION'`,
  );
  return Math.max(today, pending) < dailyQuestionLimit();
}

async function assertPendingBelow(
  manager: EntityManager,
  { userId, kind }: Pick<QaPost, 'userId' | 'kind'>,
  max: number,
): Promise<void> {
  const pending = await manager.countBy(QaPost, {
    userId,
    kind,
    status: 'PENDING',
  });
  if (pending >= max) {
    const name = kind === 'QUESTION' ? '提問' : '回答';
    throw new ConflictException(
      `你有 ${max} 則${name}還在審核，請等審核完成再送出新的`,
    );
  }
}

/** 鎖到交易結束，避免寫入回答時提問剛好被刪除或下架 */
async function findPublishedQuestion(
  manager: EntityManager,
  roleId: number,
  publicId: string,
): Promise<number> {
  const question = await manager.findOne(QaPost, {
    where: { publicId, roleId, kind: 'QUESTION', status: 'PUBLISHED' },
    lock: { mode: 'pessimistic_read' },
  });
  if (!question) throw new BadRequestException(['找不到這則提問']);
  return question.id;
}

async function insert(
  manager: EntityManager,
  values: Partial<QaPost> & Pick<QaPost, 'userId'>,
): Promise<MyQaPost> {
  const { identifiers } = await manager.insert(QaPost, values);
  await manager.increment(User, { id: values.userId }, 'qaPostCount', 1);
  const post = await manager.findOneOrFail(QaPost, {
    where: { id: (identifiers[0] as { id: number }).id },
    relations: QA_RELATIONS,
  });
  return { ...toQaPost(post), answersByOthers: 0 };
}
