// src/companies/stats.controller.ts
import { Controller, Get, Query } from '@nestjs/common';
import { StatsService } from './stats.service';
import { CompaniesService } from './companies.service';

@Controller('stats')
export class StatsController {
  constructor(
    private readonly statsService: StatsService,
    private readonly companiesService: CompaniesService // 注入既有的 Service 以複用邏輯
  ) {}

  // 取得產業薪資排行 (長條圖)
  @Get('industry-salary')
  async getIndustrySalary() {
    return this.statsService.getIndustrySalaryStats();
  }

  // 取得散佈圖數據
  @Get('scatter-data')
  async getScatterData() {
    return this.statsService.getScatterData();
  }

  // 全台縣市熱力圖 (3D 互動地圖用)
  @Get('map-data')
  async getMapData() {
    return this.statsService.getMapData();
  }

  // 薪資百分位（求職戰情室用）
  @Get('salary-percentile')
  async getSalaryPercentile(
    @Query('jobTitle') jobTitle: string,
    @Query('yourSalary') yourSalary?: string,
    @Query('city') city?: string,
  ) {
    if (!jobTitle || !jobTitle.trim()) {
      return { sufficient: false, sampleSize: 0, message: '請提供 jobTitle' };
    }
    return this.statsService.getSalaryPercentile({
      jobTitle: jobTitle.trim(),
      yourSalary: yourSalary ? Number(yourSalary) : undefined,
      city: city?.trim() || undefined,
    });
  }

  // 轉職路徑（求職戰情室用）
  @Get('career-transitions')
  async getCareerTransitions(@Query('fromJobTitle') fromJobTitle: string) {
    if (!fromJobTitle || !fromJobTitle.trim()) {
      return {
        sufficient: false,
        sampleSize: 0,
        transitions: [],
        message: '請提供 fromJobTitle',
      };
    }
    return this.statsService.getCareerTransitions(fromJobTitle.trim());
  }

  // 公司 PK 接口 (接收 ?ids=1,2)
  @Get('compare')
  async compareCompanies(@Query('ids') ids: string) {
    if (!ids) return [];
    const idArray = ids.split(',').map(id => Number(id));
    
    // 平行執行兩次查詢，複用昨天的 findOneWithStats 強大邏輯
    const results = await Promise.all(
        idArray.map(id => this.companiesService.findOneWithStats(id).catch(() => null))
    );
    
    // 過濾掉找不到的公司
    return results.filter(r => r !== null);
  }
}