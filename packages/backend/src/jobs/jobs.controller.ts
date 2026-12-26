import type { JobItem, JobMap, Paginated } from '@careerpilot/shared';
import { Controller, Get, Query } from '@nestjs/common';
import { JobListQuery, JobMapQuery } from './jobs.dto';
import { JobsService } from './jobs.service';

@Controller('jobs')
export class JobsController {
  constructor(private readonly jobs: JobsService) {}

  @Get()
  list(@Query() query: JobListQuery): Promise<Paginated<JobItem>> {
    return this.jobs.list(query);
  }

  @Get('map')
  map(@Query() query: JobMapQuery): Promise<JobMap> {
    return this.jobs.map(query);
  }
}
