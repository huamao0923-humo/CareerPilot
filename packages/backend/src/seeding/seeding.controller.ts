// src/seeding/seeding.controller.ts
import { Controller, Get } from '@nestjs/common';
import { SeedingService } from './seeding.service';

@Controller('seeding')
export class SeedingController {
  constructor(private readonly seedingService: SeedingService) {}

  @Get()
  async executeSeed() {
    // 呼叫你剛剛確認的職場現況生成方法
    return await this.seedingService.seedWorkExperiences();
  }
}