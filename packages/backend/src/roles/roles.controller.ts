import type { RoleDetail, RoleItem } from '@careerpilot/shared';
import { Controller, Get, Param } from '@nestjs/common';
import { RolesService } from './roles.service';

@Controller('roles')
export class RolesController {
  constructor(private readonly roles: RolesService) {}

  @Get()
  list(): Promise<RoleItem[]> {
    return this.roles.list();
  }

  @Get(':slug')
  detail(@Param('slug') slug: string): Promise<RoleDetail> {
    return this.roles.detail(slug);
  }
}
