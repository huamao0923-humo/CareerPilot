import type {
  CompanyDetail,
  CompanyListItem,
  CompanySalaryList,
  CompanySearchItem,
  DepartmentCategoryItem,
  IndustryItem,
  Paginated,
  RegisteredCompanyItem,
} from '@careerpilot/shared';
import { Controller, Get, Param, Query } from '@nestjs/common';
import { IdParam } from '../common/query.dto';
import {
  CompanyListQuery,
  CompanySearchQuery,
  IndustryQuery,
} from './companies.dto';
import { CompaniesService } from './companies.service';

@Controller('companies')
export class CompaniesController {
  constructor(private readonly companies: CompaniesService) {}

  @Get()
  list(@Query() query: CompanyListQuery): Promise<Paginated<CompanyListItem>> {
    return this.companies.list(query);
  }

  @Get('search')
  search(@Query() { q }: CompanySearchQuery): Promise<CompanySearchItem[]> {
    return this.companies.search(q);
  }

  @Get('register')
  register(
    @Query() { q }: CompanySearchQuery,
  ): Promise<RegisteredCompanyItem[]> {
    return this.companies.register(q);
  }

  @Get('industries')
  industries(@Query() { listed }: IndustryQuery): Promise<IndustryItem[]> {
    return this.companies.industries(Boolean(listed));
  }

  @Get('department-categories')
  departmentCategories(): Promise<DepartmentCategoryItem[]> {
    return this.companies.departmentCategories();
  }

  @Get(':id')
  detail(@Param() { id }: IdParam): Promise<CompanyDetail> {
    return this.companies.detail(id);
  }

  @Get(':id/salaries')
  salaries(@Param() { id }: IdParam): Promise<CompanySalaryList> {
    return this.companies.salaries(id);
  }
}
