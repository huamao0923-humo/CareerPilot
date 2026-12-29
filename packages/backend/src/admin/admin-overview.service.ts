import type { AdminOverview } from '@careerpilot/shared';
import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { REVIEWABLE_PROGRESS } from '../progress/admin-progress.service';
import { REVIEWABLE_WORKPLACE } from '../workplace/admin-workplace.service';
import { VISIBLE_PENDING_COMPANIES } from './admin-companies.service';

@Injectable()
export class AdminOverviewService {
  constructor(private readonly db: DataSource) {}

  async get(): Promise<AdminOverview> {
    const [{ overview }] = await this.db.query<[{ overview: AdminOverview }]>(
      `SELECT json_build_object(
         'pending', json_build_object(
           'submissions', (SELECT count(*) FROM submissions WHERE status = 'PENDING'),
           'reports', (SELECT count(*) FROM content_reports WHERE status = 'OPEN'),
           'editorial', (SELECT count(*) FROM editorial_items WHERE status = 'PENDING'),
           'qa', (SELECT count(*) FROM qa_posts WHERE status = 'PENDING'),
           'progress', (SELECT count(*) ${REVIEWABLE_PROGRESS} AND p."reviewStatus" = 'PENDING'),
           'workplace', (SELECT count(*) ${REVIEWABLE_WORKPLACE} WHERE w."reviewStatus" = 'PENDING'),
           'companies', (SELECT count(*) ${VISIBLE_PENDING_COMPANIES})
         ),
         'companies', (SELECT count(*) FROM companies WHERE status = 'ACTIVE'),
         'members', (SELECT json_build_object(
           'total', count(*),
           'newThisWeek', count(*) FILTER (WHERE "createdAt" > now() - interval '7 days'),
           'suspended', count("suspendedAt")
         ) FROM users)
       ) AS overview`,
    );
    return overview;
  }
}
