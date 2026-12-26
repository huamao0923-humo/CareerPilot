import type {
  AdminSubmission,
  CreateSubmission,
  ModerationAction,
  MySubmission,
} from '@careerpilot/shared';
import type { QueryRunner } from 'typeorm';
import { JobRole } from '../src/roles/job-role.entity';
import type { TestApp } from './test-app';

export const ROLE_SLUG = 'test-role';
/** 刻意超過 60 字，且 60 字之後才出現 SECRET，用來確認截斷 */
export const PROCESS = `${'虛構的面試流程'.repeat(10)}SECRET只有解鎖後才看得到`;

export const interview = (
  override: object = {},
): NonNullable<CreateSubmission['interview']> => ({
  interviewMonth: '2025-06',
  result: 'OFFER',
  difficulty: 3,
  rounds: 2,
  process: PROCESS,
  questions: ['虛構考題一', '虛構考題二'],
  advice: '虛構建議',
  ...override,
});

export const salary = (
  override: object = {},
): NonNullable<CreateSubmission['salary']> => ({
  kind: 'CURRENT',
  year: 2025,
  baseMonthly: 50_000,
  guaranteedBonusMonths: 2,
  holidayBonusAnnual: 6_000,
  variableBonusAnnual: 50_000,
  stockAnnual: 0,
  yearsExperience: 3,
  overtime: 'SOMETIMES',
  ...override,
});

export async function createRole(t: TestApp, slug = ROLE_SLUG): Promise<void> {
  await t.db
    .getRepository(JobRole)
    .insert({ slug, name: `測試職務 ${slug}`, category: '測試' });
}

export async function createCompany(t: TestApp, name: string): Promise<number> {
  const [{ id }] = await t.db.query<[{ id: number }]>(
    `INSERT INTO companies (name, status) VALUES ($1, 'ACTIVE') RETURNING id`,
    [name],
  );
  return id;
}

/** 等到至少 count 個連線在等資料庫的鎖 */
export async function untilBlocked(t: TestApp, count = 1): Promise<void> {
  const deadline = Date.now() + 5000;
  for (;;) {
    const waiting = await t.db.query<unknown[]>(
      `SELECT 1 FROM pg_stat_activity
       WHERE datname = current_database() AND wait_event_type = 'Lock'`,
    );
    if (waiting.length >= count) return;
    if (Date.now() > deadline) throw new Error('沒有等待鎖');
  }
}

/** 另開一個交易；work 沒有提交就還原 */
export async function withTransaction(
  t: TestApp,
  work: (runner: QueryRunner) => Promise<void>,
): Promise<void> {
  const runner = t.db.createQueryRunner();
  try {
    await runner.startTransaction();
    await work(runner);
  } finally {
    await runner.release();
  }
}

export async function submit(
  t: TestApp,
  token: string,
  body: Partial<CreateSubmission>,
): Promise<MySubmission> {
  const res = await t
    .send('post', '/submissions', { token })
    .send({ roleSlug: ROLE_SLUG, jobTitle: '測試職稱', ...body })
    .expect(201);
  return res.body as MySubmission;
}

/** 讓已通過的薪資立即公開，不等同時含面試時的隨機延後 */
export async function revealSalaries(t: TestApp): Promise<void> {
  await t.db.query(
    `UPDATE salary_reports SET "visibleFrom" = now() WHERE "visibleFrom" > now()`,
  );
}

export async function moderate(
  t: TestApp,
  token: string,
  id: number,
  action: ModerationAction['action'],
  note?: string,
): Promise<AdminSubmission> {
  const res = await t
    .send('post', `/admin/submissions/${id}/actions`, { token })
    .send({ action, note })
    .expect(200);
  return res.body as AdminSubmission;
}
