// Path: src/work-shares/work-shares.service.ts
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { WorkShare } from './entities/work-share.entity';
import { CreateWorkShareDto } from './dto/create-work-share.dto'; // ✅ 修正路徑：進入同層 dto 資料夾
import { User } from '../users/entities/user.entity';

@Injectable()
export class WorkSharesService {
  constructor(
    @InjectRepository(WorkShare)
    private workShareRepo: Repository<WorkShare>,
  ) {}

  async create(createWorkShareDto: CreateWorkShareDto, user: User) {
    const workShare = this.workShareRepo.create({
      ...createWorkShareDto,
      user,
      userId: user.id,
    });
    return await this.workShareRepo.save(workShare);
  }

  async findAll() {
    return await this.workShareRepo.find({
      relations: ['company', 'user'],
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: number) {
    const workShare = await this.workShareRepo.findOne({
      where: { id },
      relations: ['company', 'user'],
    });
    if (!workShare) throw new NotFoundException(`WorkShare #${id} not found`);
    return workShare;
  }
}