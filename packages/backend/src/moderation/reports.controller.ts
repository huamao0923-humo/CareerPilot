import { Body, Controller, Post } from '@nestjs/common';
import { hours, Throttle } from '@nestjs/throttler';
import { CreateReportDto } from './moderation.dto';
import { ModerationService } from './moderation.service';

@Controller('reports')
export class ReportsController {
  constructor(private readonly moderation: ModerationService) {}

  @Post()
  @Throttle({ default: { limit: 10, ttl: hours(1) } })
  async create(@Body() body: CreateReportDto): Promise<{ received: true }> {
    await this.moderation.createReport(body);
    return { received: true };
  }
}
