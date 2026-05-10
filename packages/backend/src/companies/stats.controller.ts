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