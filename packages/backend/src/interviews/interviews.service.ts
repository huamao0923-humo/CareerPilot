// Path: src/interviews/interviews.service.ts
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Interview } from './entities/interview.entity';
import { CreateInterviewDto } from './dto/create-interview.dto';
import { User } from '../users/entities/user.entity';

@Injectable()
export class InterviewsService {
  constructor(
    @InjectRepository(Interview)
    private interviewRepo: Repository<Interview>,
  ) {}

  // 建立面試心得
  async create(createInterviewDto: CreateInterviewDto, user: User) {
    const interview = this.interviewRepo.create({
      ...createInterviewDto,
      user, // 綁定當前登入者
      userId: user.id,
    });
    return await this.interviewRepo.save(interview);
  }

  // 取得所有面試心得 (包含公司與發文者資訊)
  async findAll() {
    return await this.interviewRepo.find({
      relations: ['company', 'user'],
      order: { createdAt: 'DESC' },
    });
  }

  // 取得單筆
  async findOne(id: number) {
    const interview = await this.interviewRepo.findOne({
      where: { id },
      relations: ['company', 'user'],
    });
    if (!interview) throw new NotFoundException(`Interview #${id} not found`);
    return interview;
  }
}