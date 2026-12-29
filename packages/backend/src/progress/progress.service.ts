import type { MyProgress } from '@careerpilot/shared';
import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { DataSource, type EntityManager } from 'typeorm';
import {
  currentTaipeiMonth,
  taipeiDaysAgo,
  taipeiToday,
  yearsBefore,
} from '../common/taipei-time';
import { Company } from '../companies/company.entity';
import {
  assertOneCompany,
  deleteUnusedPendingCompanies,
  findOrCreateCompany,
} from '../companies/pending-companies';
import { JobRole } from '../roles/job-role.entity';
import { User } from '../users/user.entity';
import type { SaveProgressDto } from './progress.dto';
import { ProgressReport } from './progress-report.entity';

const MAX_REPORTS_PER_USER = 200;
const RELATIONS = { company: true, role: true };

/** 影響統計的欄位；任何一項有變動就要重新審核 */
const COUNTED_FIELDS = [
  'companyId',
  'roleId',
  'stage',
  'outcome',
  'month',
  'waitBand',
  'salaryTiming',
  'shareInStats',
] as const;

/** 本人的應徵紀錄。統計在 ProgressStatsService，審核在 AdminProgressService。 */
@Injectable()
export class ProgressService {
  constructor(private readonly db: DataSource) {}

  async list(user: User): Promise<MyProgress[]> {
    const reports = await this.db.getRepository(ProgressReport).find({
      where: { userId: user.id },
      relations: RELATIONS,
      order: { updatedAt: 'DESC', id: 'DESC' },
    });
    return reports.map((report) => toMyProgress(report, user));
  }

  create(user: User, input: SaveProgressDto): Promise<MyProgress> {
    return this.db.transaction(async (manager) => {
      // 鎖住使用者，同時送出多筆也不會超過上限。要在新增公司之前，與刪除帳號的上鎖順序一致
      await manager.findOneOrFail(User, {
        select: { id: true },
        where: { id: user.id },
        lock: { mode: 'for_no_key_update' },
      });
      if (
        (await manager.countBy(ProgressReport, { userId: user.id })) >=
        MAX_REPORTS_PER_USER
      ) {
        throw new ConflictException(
          `應徵紀錄最多 ${MAX_REPORTS_PER_USER} 筆，請先刪除不需要的紀錄`,
        );
      }
      const values = await toValues(manager, user.id, input);
      const { identifiers } = await manager.insert(ProgressReport, {
        userId: user.id,
        ...values,
      });
      return load(manager, user, (identifiers[0] as { id: number }).id);
    });
  }

  update(user: User, id: number, input: SaveProgressDto): Promise<MyProgress> {
    return this.db.transaction(async (manager) => {
      // 鎖住這一筆：與審核同時發生時，沒看過的內容不會變成已計入
      const report = await manager.findOne(ProgressReport, {
        where: { id, userId: user.id },
        lock: { mode: 'pessimistic_write' },
      });
      if (!report) throw new NotFoundException('找不到這筆紀錄');
      const values = await toValues(manager, user.id, input, report);
      if (COUNTED_FIELDS.some((field) => report[field] !== values[field])) {
        await manager.update(ProgressReport, id, {
          ...values,
          reviewStatus: 'PENDING',
          version: report.version + 1,
        });
      } else if (report.waitingSince !== values.waitingSince) {
        await manager.update(ProgressReport, id, {
          waitingSince: values.waitingSince,
        });
      }
      if (report.companyId !== values.companyId) {
        await deleteUnusedPendingCompanies(manager);
      }
      return load(manager, user, id);
    });
  }

  async remove(userId: number, id: number): Promise<void> {
    await this.db.transaction(async (manager) => {
      const { affected } = await manager.delete(ProgressReport, { id, userId });
      if (!affected) throw new NotFoundException('找不到這筆紀錄');
      await deleteUnusedPendingCompanies(manager);
    });
  }
}

/** saved：修改前的紀錄。日期沒改就不重查範圍，時間久了仍可以取消同意；公司沒改時，待審中也可以沿用 */
async function toValues(
  manager: EntityManager,
  userId: number,
  input: SaveProgressDto,
  saved?: ProgressReport,
) {
  assertOneCompany(input);
  const { outcome, waitingSince, month, waitBand } = input;
  const waiting = outcome === 'WAITING';
  const answered = ['ADVANCED', 'OFFER', 'REJECTED'].includes(outcome);
  const problems: string[] = [];
  if (waiting && !waitingSince) {
    problems.push('還在等時，請填寫投履歷或面試的日期');
  }
  if (!waiting && waitingSince) {
    problems.push('只有還在等時才填寫投履歷或面試的日期');
  }
  if (waiting && month) problems.push('還在等時不需要填寫月份');
  if (!waiting && !month) problems.push('請選擇這一關的月份');
  if (answered && !waitBand) problems.push('請選擇等了多久才有消息');
  if (!answered && waitBand) problems.push('這個結果不需要填寫等了多久');

  const today = taipeiToday();
  const thisMonth = currentTaipeiMonth();
  if (
    waitingSince &&
    waitingSince !== saved?.waitingSince &&
    (waitingSince < yearsBefore(today, 1) || waitingSince > today)
  ) {
    problems.push('等待的起算日需為一年內的日期，不能晚於今天');
  }
  if (
    month &&
    month !== saved?.month &&
    (month < yearsBefore(thisMonth, 2) || month > thisMonth)
  ) {
    problems.push('月份需為兩年內，不能晚於這個月');
  }
  // 月初到今天都還沒超過 30 天，就不可能等超過 30 天
  if (
    (outcome === 'NO_REPLY' || waitBand === 'OVER_30') &&
    month &&
    `${month}-01` >= taipeiDaysAgo(30)
  ) {
    problems.push('這個月份到今天還沒超過 30 天，請確認月份、結果或等待時間');
  }
  if (problems.length > 0) throw new BadRequestException(problems);

  const role = await manager.findOneBy(JobRole, { slug: input.roleSlug });
  if (!role) throw new BadRequestException(['找不到這個職務']);
  const companyId = input.newCompanyName
    ? await findOrCreateCompany(manager, input.newCompanyName, userId)
    : input.companyId!;
  if (
    input.companyId &&
    companyId !== saved?.companyId &&
    !(await manager.existsBy(Company, { id: companyId, status: 'ACTIVE' }))
  ) {
    throw new BadRequestException(['找不到這家公司']);
  }
  return {
    companyId,
    roleId: role.id,
    stage: input.stage,
    outcome,
    month: month || waitingSince!.slice(0, 7),
    waitingSince: waitingSince || null,
    waitBand: waitBand || null,
    salaryTiming: input.salaryTiming || null,
    shareInStats: input.shareInStats,
  };
}

async function load(
  manager: EntityManager,
  user: User,
  id: number,
): Promise<MyProgress> {
  const report = await manager.findOneOrFail(ProgressReport, {
    where: { id },
    relations: RELATIONS,
  });
  return toMyProgress(report, user);
}

function toMyProgress(report: ProgressReport, user: User): MyProgress {
  const company = report.company!;
  const role = report.role!;
  return {
    id: report.id,
    company: { id: company.id, name: company.name },
    isNewCompany: company.status === 'PENDING',
    role: { slug: role.slug, name: role.name },
    stage: report.stage,
    outcome: report.outcome,
    month: report.month,
    waitingSince: report.waitingSince,
    waitBand: report.waitBand,
    salaryTiming: report.salaryTiming,
    shareInStats: report.shareInStats,
    statsStatus: statsStatus(report, user),
  };
}

function statsStatus(
  { shareInStats, reviewStatus }: ProgressReport,
  { emailVerifiedAt }: User,
): MyProgress['statsStatus'] {
  if (!shareInStats) return 'PRIVATE';
  return emailVerifiedAt ? reviewStatus : 'UNVERIFIED';
}
