import type { MyExperience, MyProfile } from '@careerpilot/shared';
import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { DataSource, type EntityManager } from 'typeorm';
import { JobRole } from '../roles/job-role.entity';
import { User } from '../users/user.entity';
import type { SaveExperienceDto, SaveProfileDto } from './profile.dto';
import { UserExperience } from './user-experience.entity';
import { UserProfile } from './user-profile.entity';

/** 主要用來擋灌水 */
const MAX_EXPERIENCES_PER_USER = 30;

/** 個人身分與工作經歷。只給本人看，任何公開或後台的 API 都不得使用。 */
@Injectable()
export class ProfileService {
  constructor(private readonly db: DataSource) {}

  get(userId: number): Promise<MyProfile> {
    return load(this.db.manager, userId);
  }

  save(userId: number, input: SaveProfileDto): Promise<MyProfile> {
    return this.db.transaction(async (manager) => {
      const role = input.roleSlug
        ? await manager.findOneBy(JobRole, { slug: input.roleSlug })
        : null;
      if (input.roleSlug && !role) {
        throw new BadRequestException(['找不到這個職稱']);
      }
      // 先更新使用者，與刪除帳號的上鎖順序一致
      await manager.update(User, userId, { nickname: input.nickname });
      await manager.upsert(
        UserProfile,
        {
          userId,
          jobStatus: input.jobStatus ?? null,
          roleId: role?.id ?? null,
          yearsExperience: input.yearsExperience ?? null,
          city: input.city || null,
        },
        ['userId'],
      );
      return load(manager, userId);
    });
  }

  addExperience(
    userId: number,
    input: SaveExperienceDto,
  ): Promise<MyExperience> {
    const values = toValues(input);
    return this.db.transaction(async (manager) => {
      // 同時送出多筆也不會超過上限
      await manager.findOneOrFail(User, {
        select: { id: true },
        where: { id: userId },
        lock: { mode: 'for_no_key_update' },
      });
      if (
        (await manager.countBy(UserExperience, { userId })) >=
        MAX_EXPERIENCES_PER_USER
      ) {
        throw new ConflictException(
          `工作經歷最多 ${MAX_EXPERIENCES_PER_USER} 筆，請先刪除不需要的`,
        );
      }
      return toMyExperience(
        await manager.save(UserExperience, { userId, ...values }),
      );
    });
  }

  async updateExperience(
    userId: number,
    id: number,
    input: SaveExperienceDto,
  ): Promise<MyExperience> {
    const values = toValues(input);
    const { affected } = await this.db
      .getRepository(UserExperience)
      .update({ id, userId }, values);
    if (!affected) throw new NotFoundException('找不到這筆工作經歷');
    return toMyExperience({ id, ...values });
  }

  async removeExperience(userId: number, id: number): Promise<void> {
    const { affected } = await this.db
      .getRepository(UserExperience)
      .delete({ id, userId });
    if (!affected) throw new NotFoundException('找不到這筆工作經歷');
  }
}

function toValues(input: SaveExperienceDto) {
  const { companyName, jobTitle, startMonth, endMonth } = input;
  if (endMonth !== null && endMonth < startMonth) {
    throw new BadRequestException(['離職月份不能早於到職月份']);
  }
  return {
    companyName,
    jobTitle,
    startMonth,
    endMonth,
    description: input.description || null,
  };
}

async function load(
  manager: EntityManager,
  userId: number,
): Promise<MyProfile> {
  const { nickname } = await manager.findOneByOrFail(User, { id: userId });
  const profile = await manager.findOne(UserProfile, {
    where: { userId },
    relations: { role: true },
  });
  // 在職的排最前面，其餘依離職時間由近到遠
  const experiences = await manager.find(UserExperience, {
    where: { userId },
    order: {
      endMonth: { direction: 'DESC', nulls: 'FIRST' },
      startMonth: 'DESC',
      id: 'DESC',
    },
  });
  const role = profile?.role;
  return {
    nickname,
    jobStatus: profile?.jobStatus ?? null,
    role: role ? { slug: role.slug, name: role.name } : null,
    yearsExperience: profile?.yearsExperience ?? null,
    city: profile?.city ?? null,
    experiences: experiences.map(toMyExperience),
  };
}

function toMyExperience(
  row: Pick<UserExperience, keyof MyExperience>,
): MyExperience {
  const { id, companyName, jobTitle, startMonth, endMonth, description } = row;
  return { id, companyName, jobTitle, startMonth, endMonth, description };
}
