import type {
  CompanyWorkplace,
  MyWorkplace,
  WorkplaceAnswer,
  WorkplaceQuestion,
} from '@careerpilot/shared';
import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { DataSource, type EntityManager } from 'typeorm';
import { WORKPLACE_QUESTIONS } from '../common/enums';
import { MAILBOX } from '../common/mailbox';
import { Company } from '../companies/company.entity';
import {
  deleteUnusedPendingCompanies,
  findOrCreateCompany,
} from '../companies/pending-companies';
import { User } from '../users/user.entity';
import { type AnswerTally, toCompanyWorkplace } from './to-company-workplace';
import type { CreateWorkplaceDto, SaveWorkplaceDto } from './workplace.dto';
import { WorkplaceReport } from './workplace-report.entity';

/** 三年內很少人待過這麼多家，主要用來擋灌水 */
const MAX_REPORTS_PER_USER = 10;

const ANSWER_ROWS = WORKPLACE_QUESTIONS.map(
  (question) => `('${question}', latest."${question}")`,
).join(', ');

/** 本人的回報與公開統計。審核在 AdminWorkplaceService。 */
@Injectable()
export class WorkplaceService {
  constructor(private readonly db: DataSource) {}

  async list(user: User): Promise<MyWorkplace[]> {
    const reports = await this.db.getRepository(WorkplaceReport).find({
      where: { userId: user.id },
      relations: { company: true },
      order: { updatedAt: 'DESC', id: 'DESC' },
    });
    return reports.map((report) => toMyWorkplace(report, user));
  }

  create(user: User, input: CreateWorkplaceDto): Promise<MyWorkplace> {
    const values = toValues(input);
    return this.db.transaction(async (manager) => {
      // 先鎖住使用者再新增公司，與刪除帳號的上鎖順序一致
      await lockUser(manager, user.id);
      const companyId = await findOrCreateCompany(
        manager,
        input.newCompanyName,
        user.id,
      );
      await insertReport(manager, { userId: user.id, companyId }, values);
      return load(manager, user, companyId);
    });
  }

  save(
    user: User,
    companyId: number,
    input: SaveWorkplaceDto,
  ): Promise<MyWorkplace> {
    const values = toValues(input);
    return this.db.transaction(async (manager) => {
      const where = { userId: user.id, companyId };
      // 鎖住這一筆：與審核同時發生時，沒看過的內容不會變成已計入
      const saved = await manager.findOne(WorkplaceReport, {
        where,
        lock: { mode: 'pessimistic_write' },
      });
      if (!saved) {
        // 填過的公司待審中也可以修改，沒填過的只能選已公開的
        if (
          !(await manager.existsBy(Company, {
            id: companyId,
            status: 'ACTIVE',
          }))
        ) {
          throw new BadRequestException(['找不到這家公司']);
        }
        await lockUser(manager, user.id);
        await insertReport(manager, where, values);
      } else if (
        saved.employment !== values.employment ||
        WORKPLACE_QUESTIONS.some((key) => saved[key] !== values[key])
      ) {
        await manager.update(WorkplaceReport, saved.id, {
          ...values,
          reviewStatus: 'PENDING',
          version: saved.version + 1,
        });
      }
      return load(manager, user, companyId);
    });
  }

  async remove(userId: number, companyId: number): Promise<void> {
    await this.db.transaction(async (manager) => {
      const { affected } = await manager.delete(WorkplaceReport, {
        userId,
        companyId,
      });
      if (!affected) throw new NotFoundException('找不到這筆回報');
      await deleteUnusedPendingCompanies(manager);
    });
  }

  /** 只算 Email 已驗證、審核員已計入的；同一個信箱的多個帳號只取最近更新的一筆 */
  async forCompany(companyId: number): Promise<CompanyWorkplace> {
    if (
      !(await this.db
        .getRepository(Company)
        .existsBy({ id: companyId, status: 'ACTIVE' }))
    ) {
      throw new NotFoundException('找不到這家公司');
    }
    const tallies = await this.db.query<AnswerTally[]>(
      `SELECT a.question, a.answer, count(*)::int AS people
       FROM (
         SELECT DISTINCT ON (person) ${MAILBOX} AS person, w.*
         FROM workplace_reports w
         JOIN users u ON u.id = w."userId" AND u."emailVerifiedAt" IS NOT NULL
         WHERE w."companyId" = $1 AND w."reviewStatus" = 'INCLUDED'
         ORDER BY person, w."updatedAt" DESC, w.id DESC
       ) latest
       CROSS JOIN LATERAL (VALUES ${ANSWER_ROWS}) AS a (question, answer)
       WHERE a.answer IS NOT NULL
       GROUP BY a.question, a.answer`,
      [companyId],
    );
    return toCompanyWorkplace(tallies);
  }
}

function toValues(input: SaveWorkplaceDto) {
  const values = {
    employment: input.employment,
    ...toAnswers((question) => input[question] ?? null),
  };
  if (WORKPLACE_QUESTIONS.every((question) => !values[question])) {
    throw new BadRequestException(['請至少回答一題']);
  }
  return values;
}

/** 同時送出多筆也不會重複或超過上限 */
async function lockUser(manager: EntityManager, id: number): Promise<void> {
  await manager.findOneOrFail(User, {
    select: { id: true },
    where: { id },
    lock: { mode: 'for_no_key_update' },
  });
}

/** 需先鎖住使用者 */
async function insertReport(
  manager: EntityManager,
  where: { userId: number; companyId: number },
  values: ReturnType<typeof toValues>,
): Promise<void> {
  if (await manager.existsBy(WorkplaceReport, where)) {
    throw new ConflictException('你已經回報過這家公司，請重新整理後再修改');
  }
  if (
    (await manager.countBy(WorkplaceReport, { userId: where.userId })) >=
    MAX_REPORTS_PER_USER
  ) {
    throw new ConflictException(
      `工作體驗最多回報 ${MAX_REPORTS_PER_USER} 家公司，請先刪除不需要的`,
    );
  }
  await manager.insert(WorkplaceReport, { ...where, ...values });
}

async function load(
  manager: EntityManager,
  user: User,
  companyId: number,
): Promise<MyWorkplace> {
  const report = await manager.findOneOrFail(WorkplaceReport, {
    where: { userId: user.id, companyId },
    relations: { company: true },
  });
  return toMyWorkplace(report, user);
}

export function toAnswers(
  answerOf: (question: WorkplaceQuestion) => WorkplaceAnswer | null,
): MyWorkplace['answers'] {
  return Object.fromEntries(
    WORKPLACE_QUESTIONS.map((question) => [question, answerOf(question)]),
  ) as MyWorkplace['answers'];
}

function toMyWorkplace(report: WorkplaceReport, user: User): MyWorkplace {
  const company = report.company!;
  return {
    company: { id: company.id, name: company.name },
    isNewCompany: company.status === 'PENDING',
    employment: report.employment,
    answers: toAnswers((question) => report[question]),
    statsStatus: user.emailVerifiedAt ? report.reviewStatus : 'UNVERIFIED',
  };
}
