import type { Overview } from '@careerpilot/shared';
import { Controller, Get } from '@nestjs/common';
import { StatsService } from './stats.service';

@Controller('stats')
export class StatsController {
  constructor(private readonly stats: StatsService) {}

  @Get('overview')
  overview(): Promise<Overview> {
    return this.stats.overview();
  }
}
