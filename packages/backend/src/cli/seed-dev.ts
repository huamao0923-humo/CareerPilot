import type { InterviewResult, SubmissionStatus } from '@careerpilot/shared';
import type { EntityManager } from 'typeorm';
import { hashPassword } from '../auth/password';
import { Company } from '../companies/company.entity';
import { ContentReport } from '../moderation/content-report.entity';
import { JobRole } from '../roles/job-role.entity';
import { InterviewReport } from '../submissions/interview-report.entity';
import { annualAmounts } from '../submissions/salary-formula';
import { SalaryReport } from '../submissions/salary-report.entity';
import { Submission } from '../submissions/submission.entity';
import { User } from '../users/user.entity';
import { runCli } from './run';

/** 前端 /dev 的一鍵登入使用同一組帳密 */
const PASSWORD = 'dev-only-password';
const DOMAIN = '@dev.test';
const COMPANY_NAMES = ['測試公司甲', '測試公司乙'];

/**
 * 本機測試資料：帳號、虛構公司與各種狀態的投稿。可重複執行，每次重建。
 * 投稿一律標明「測試資料」，也不掛在真實公司底下。
 */
runCli(async (db) => {
  const { host } = db.options as { host?: string };
  if (
    process.env.NODE_ENV === 'production' ||
    !['localhost', '127.0.0.1', '::1'].includes(host ?? '')
  ) {
    throw new Error('seed:dev 只能在非 production 環境對本機資料庫執行');
  }
  await db.transaction(seedDev);
  console.log(
    `已建立測試資料。會員 member${DOMAIN}、審核員 moderator${DOMAIN}，密碼 ${PASSWORD}`,
  );
});

async function seedDev(manager: EntityManager): Promise<void> {
  // 正式資料庫也可能經由通道出現在 127.0.0.1，主機名稱看不出來
  const [realUser] = await manager.query<unknown[]>(
    `SELECT 1 FROM users WHERE email NOT LIKE '%' || $1 LIMIT 1`,
    [DOMAIN],
  );
  if (realUser) {
    throw new Error(
      `這個資料庫有 ${DOMAIN} 以外的帳號，可能是真實資料，已中止。如果是自己在本機註冊的，請先登入該帳號，從個人頁面刪除`,
    );
  }
  await manager.query(`DELETE FROM users WHERE email LIKE '%' || $1`, [DOMAIN]);
  await manager.query(`DELETE FROM companies WHERE name = ANY($1)`, [
    COMPANY_NAMES,
  ]);

  const password = await hashPassword(PASSWORD);
  const names = [
    'member',
    'moderator',
    'tester1',
    'tester2',
    'tester3',
    'tester4',
  ];
  const users = await manager.save(
    User,
    names.map((name, i) => ({
      email: `${name}${DOMAIN}`,
      password,
      nickname: ['測試會員', '測試審核員'][i] ?? `測試${i - 1}號`,
      role: name === 'moderator' ? ('MODERATOR' as const) : ('USER' as const),
      emailVerifiedAt: new Date(),
    })),
  );
  const [companyA, companyB] = await manager.save(
    Company,
    COMPANY_NAMES.map((name) => ({ name, status: 'ACTIVE' as const })),
  );
  const roles = await manager.find(JobRole, { order: { id: 'ASC' }, take: 3 });
  if (roles.length === 0) throw new Error('請先執行 npm run seed:roles');

  const add = async (
    index: number,
    company: Company,
    user: User,
    status: SubmissionStatus,
    parts: { interview?: InterviewResult; salary?: boolean },
  ): Promise<Submission> => {
    const published = status === 'PUBLISHED' || status === 'HIDDEN';
    const role = roles[index % roles.length];
    const submission = await manager.save(Submission, {
      userId: user.id,
      companyId: company.id,
      roleId: role.id,
      jobTitle: `${role.name}（測試）`,
      city: '台北市',
      status,
      publishedAt: published ? new Date() : null,
      moderationNote:
        status === 'REJECTED' || status === 'HIDDEN'
          ? '測試用的審核說明'
          : null,
    });
    if (parts.interview) {
      await manager.insert(InterviewReport, {
        submissionId: submission.id,
        interviewMonth: `2026-${String((index % 9) + 1).padStart(2, '0')}`,
        result: parts.interview,
        difficulty: (index % 5) + 1,
        rounds: (index % 3) + 1,
        process: `【測試資料 ${index}】這不是真實心得，只用來檢查版面。${'這一句用來測試長段落的換行與間距。'.repeat(5)}\n\n第二段：用來確認分段是否正確顯示。`,
        questions: ['測試題目一：請自我介紹', '測試題目二：說明一次專案經驗'],
        advice: '測試建議：這段文字只出現在本機。',
      });
    }
    if (parts.salary) {
      const pay = {
        kind: index % 2 ? ('OFFER' as const) : ('CURRENT' as const),
        year: 2026,
        baseMonthly: 45_000 + index * 4_000,
        guaranteedBonusMonths: 2,
        holidayBonusAnnual: 6_000,
        variableBonusAnnual: index * 15_000,
        stockAnnual: 0,
        yearsExperience: index,
        overtime: 'SOMETIMES' as const,
      };
      await manager.insert(SalaryReport, {
        submissionId: submission.id,
        ...pay,
        ...annualAmounts(pay),
        visibleFrom: published ? new Date() : null,
      });
    }
    await manager.increment(User, { id: user.id }, 'submissionCount', 1);
    return submission;
  };

  const [member, moderator, ...others] = users;
  const results: InterviewResult[] = [
    'OFFER',
    'REJECTED',
    'WAITING',
    'DECLINED',
  ];
  // 甲：5 位作者，足以顯示中位數與高低區間；乙：未達門檻
  let index = 0;
  for (const user of [member, ...others]) {
    await add(index, companyA, user, 'PUBLISHED', {
      interview: results[index % results.length],
      salary: true,
    });
    index++;
  }
  const reported = await add(index++, companyB, others[0], 'PUBLISHED', {
    interview: 'OFFER',
  });
  await add(index++, companyB, member, 'PENDING', {
    interview: 'WAITING',
    salary: true,
  });
  await add(index++, companyB, others[1], 'PENDING', { interview: 'REJECTED' });
  await add(index++, companyB, member, 'REJECTED', { interview: 'OFFER' });
  await add(index, companyB, others[2], 'HIDDEN', { interview: 'OFFER' });
  await manager.insert(ContentReport, {
    submissionId: reported.id,
    targetType: 'INTERVIEW',
    reason: 'OTHER',
    detail: '測試檢舉：用來檢查審核台的處理流程。',
  });
  // 編輯內容在本機直接公開；每一類留最後一筆待審，用來測審核台
  await manager.query(
    `UPDATE editorial_items
     SET status = 'PUBLISHED', "reviewedAt" = now(), "reviewedByUserId" = $1, note = '測試資料：未經人工審核'
     WHERE status = 'PENDING' AND id NOT IN (SELECT max(id) FROM editorial_items GROUP BY kind)`,
    [moderator.id],
  );
}
