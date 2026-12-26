import type { MySubmission } from '@careerpilot/shared';
import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { DataSource, type EntityManager } from 'typeorm';
import { Company } from '../companies/company.entity';
import {
  deleteUnusedPendingCompanies,
  findOrCreateCompany,
} from '../companies/pending-companies';
import { JobRole } from '../roles/job-role.entity';
import { User } from '../users/user.entity';
import { InterviewReport } from './interview-report.entity';
import { annualAmounts } from './salary-formula';
import { SalaryReport } from './salary-report.entity';
import { Submission } from './submission.entity';
import type { CreateSubmissionDto } from './submissions.dto';
import {
  needsConfirmation,
  SUBMISSION_RELATIONS,
  toMySubmission,
} from './to-my-submission';

@Injectable()
export class SubmissionsService {
  constructor(private readonly db: DataSource) {}

  create(userId: number, input: CreateSubmissionDto): Promise<MySubmission> {
    if (!input.companyId === !input.newCompanyName) {
      throw new BadRequestException(['請選擇一家公司，或填寫新的公司名稱']);
    }
    if (!input.interview && !input.salary) {
      throw new BadRequestException(['請至少填寫面試或薪資其中一段']);
    }
    return this.db.transaction((manager) => this.save(manager, userId, input));
  }

  async list(userId: number): Promise<MySubmission[]> {
    const submissions = await this.db.getRepository(Submission).find({
      where: { userId },
      relations: SUBMISSION_RELATIONS,
      order: { id: 'DESC' },
    });
    return submissions.map(toMySubmission);
  }

  async remove(userId: number, id: number): Promise<void> {
    await this.db.transaction(async (manager) => {
      const { affected } = await manager.delete(Submission, { id, userId });
      if (!affected) throw new NotFoundException('找不到這篇投稿');
      await deleteUnusedPendingCompanies(manager);
    });
  }

  confirm(userId: number, id: number): Promise<MySubmission> {
    return this.db.transaction(async (manager) => {
      const submission = await manager.findOne(Submission, {
        where: { id, userId },
        lock: { mode: 'pessimistic_write' },
      });
      if (!submission) throw new NotFoundException('找不到這篇投稿');
      if (!needsConfirmation(submission)) {
        throw new ConflictException('這篇投稿目前不需要確認');
      }
      await manager.update(Submission, id, { authorConfirmedAt: new Date() });
      return this.load(manager, id);
    });
  }

  private async save(
    manager: EntityManager,
    userId: number,
    input: CreateSubmissionDto,
  ): Promise<MySubmission> {
    await manager.increment(User, { id: userId }, 'submissionCount', 1);
    const role = await manager.findOneBy(JobRole, { slug: input.roleSlug });
    if (!role) throw new BadRequestException(['找不到這個職務']);

    const companyId = input.newCompanyName
      ? await findOrCreateCompany(manager, input.newCompanyName, userId)
      : input.companyId!;
    if (
      input.companyId &&
      !(await manager.existsBy(Company, { id: companyId, status: 'ACTIVE' }))
    ) {
      throw new BadRequestException(['找不到這家公司']);
    }

    const { identifiers } = await manager.insert(Submission, {
      userId,
      companyId,
      roleId: role.id,
      jobTitle: input.jobTitle,
      city: input.city || null,
    });
    const { id: submissionId } = identifiers[0] as { id: number };

    const { interview, salary } = input;
    if (interview) {
      await manager.insert(InterviewReport, {
        submissionId,
        interviewMonth: interview.interviewMonth,
        result: interview.result,
        difficulty: interview.difficulty,
        rounds: interview.rounds ?? null,
        process: interview.process,
        questions: interview.questions ?? [],
        advice: interview.advice || null,
      });
    }
    if (salary) {
      await manager.insert(SalaryReport, {
        submissionId,
        kind: salary.kind,
        year: salary.year,
        baseMonthly: salary.baseMonthly,
        guaranteedBonusMonths: salary.guaranteedBonusMonths,
        holidayBonusAnnual: salary.holidayBonusAnnual,
        variableBonusAnnual: salary.variableBonusAnnual,
        stockAnnual: salary.stockAnnual,
        yearsExperience: salary.yearsExperience,
        overtime: salary.overtime ?? null,
        ...annualAmounts(salary),
      });
    }
    return this.load(manager, submissionId);
  }

  private async load(
    manager: EntityManager,
    id: number,
  ): Promise<MySubmission> {
    return toMySubmission(
      await manager.findOneOrFail(Submission, {
        where: { id },
        relations: SUBMISSION_RELATIONS,
      }),
    );
  }
}
