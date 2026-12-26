import type { MySubmission } from '@careerpilot/shared';
import type { FindOptionsRelations } from 'typeorm';
import type { Submission } from './submission.entity';

/** toMySubmission 需要的關聯 */
export const SUBMISSION_RELATIONS = {
  company: true,
  role: true,
  interview: true,
  salary: true,
} satisfies FindOptionsRelations<Submission>;

/** 只給作者本人與審核員：包含內部 id 與原始薪資 */
export function toMySubmission(submission: Submission): MySubmission {
  const { interview, salary } = submission;
  const company = submission.company!;
  const role = submission.role!;
  return {
    id: submission.id,
    company: { id: company.id, name: company.name },
    role: { slug: role.slug, name: role.name },
    jobTitle: submission.jobTitle,
    status: submission.status,
    disputed: submission.disputed,
    hasInterview: !!interview,
    hasSalary: !!salary,
    needsConfirmation: needsConfirmation(submission),
    moderationNote: submission.moderationNote,
    createdAt: submission.createdAt.toISOString(),
    interview: interview
      ? {
          interviewMonth: interview.interviewMonth,
          result: interview.result,
          difficulty: interview.difficulty,
          rounds: interview.rounds ?? undefined,
          process: interview.process,
          questions: interview.questions,
          advice: interview.advice ?? undefined,
        }
      : null,
    salary: salary
      ? {
          kind: salary.kind,
          year: salary.year,
          baseMonthly: salary.baseMonthly,
          guaranteedBonusMonths: salary.guaranteedBonusMonths,
          holidayBonusAnnual: salary.holidayBonusAnnual,
          variableBonusAnnual: salary.variableBonusAnnual,
          stockAnnual: salary.stockAnnual,
          yearsExperience: salary.yearsExperience,
          overtime: salary.overtime ?? undefined,
          guaranteedAnnual: salary.guaranteedAnnual,
          totalAnnual: salary.totalAnnual,
        }
      : null,
  };
}

/** 重新要求確認時會清空 authorConfirmedAt */
export function needsConfirmation(submission: Submission): boolean {
  return !!submission.confirmationRequestedAt && !submission.authorConfirmedAt;
}
