// Path: src/companies/stats.service.ts
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Company } from './entities/company.entity';
import { WorkShare } from '../work-shares/entities/work-share.entity';
import { Interview } from '../interviews/entities/interview.entity';

@Injectable()
export class StatsService {
  constructor(
    @InjectRepository(Company)
    private companyRepo: Repository<Company>,

    @InjectRepository(WorkShare)
    private workShareRepo: Repository<WorkShare>,

    @InjectRepository(Interview)
    private interviewRepo: Repository<Interview>,
  ) {}

  // ==========================================
  // 1. 取得各產業平均薪資 (長條圖用)
  // 策略：使用 WorkShare (職場現況) 的數據較為真實
  // ==========================================
  async getIndustrySalaryStats() {
    const result = await this.workShareRepo.createQueryBuilder('ws')
      .leftJoin('ws.company', 'company')
      .select('company.industry', 'name') 
      .addSelect('ROUND(AVG(ws.salary))', 'salary')
      .addSelect('COUNT(ws.id)', 'count')
      .where('ws.salaryUnit = :unit', { unit: 'MONTHLY' })
      .andWhere('ws.salary > 0')
      .andWhere('company.industry IS NOT NULL')
      .andWhere("company.industry != ''")
      .groupBy('company.industry')
      .having('COUNT(ws.id) >= 1') // 測試階段先降為 >= 1，正式可改回 3
      .orderBy('"salary"', 'DESC')
      .limit(10)
      .getRawMany();

    return result.map(item => ({
        name: item.name,
        salary: parseInt(item.salary, 10),
        count: parseInt(item.count, 10)
    }));
  }

  // ==========================================
  // 2. 取得工時 vs 薪資散佈圖數據 (Scatter Chart用)
  // 策略：必須使用 WorkShare，因為 Interview 沒有工時/加班評分
  // ==========================================
  async getScatterData() {
    const result = await this.workShareRepo.createQueryBuilder('ws')
      .leftJoin('ws.company', 'company')
      .select('company.name', 'name')
      .addSelect('company.id', 'companyId')
      .addSelect('ROUND(AVG(ws.salary))', 'salary') 
      .addSelect('AVG(ws.overtimeRating)', 'overtime') 
      .addSelect('AVG(ws.workloadRating)', 'workload') 
      .where('ws.salaryUnit = :unit', { unit: 'MONTHLY' })
      .andWhere('ws.salary > 0')
      .groupBy('company.id')
      .addGroupBy('company.name') // Postgres 要求 select 欄位需在 group by 中
      .having('COUNT(ws.id) >= 1') // 測試階段先降為 >= 1
      .limit(50) 
      .getRawMany();

    return result.map(item => ({
        name: item.name,
        companyId: item.companyId,
        x: parseInt(item.salary, 10), 
        y: parseFloat(parseFloat(item.overtime).toFixed(1)), 
        z: parseFloat(parseFloat(item.workload).toFixed(1)) 
    }));
  }

  // ==========================================
  // 3. 取得兩間公司 PK 數據
  // ==========================================
  async compareCompanies(companyIds: string[]) {
    if (!companyIds || companyIds.length !== 2) return [];

    const ids = companyIds.map(id => Number(id));
    
    const results: any[] = []; 

    for (const id of ids) {
        // 使用 WorkShare 計算平均薪資與各項評分
        const stats = await this.workShareRepo.createQueryBuilder('ws')
            .leftJoin('ws.company', 'company')
            .select('company.name', 'name')
            .addSelect('company.id', 'id')
            .addSelect('ROUND(AVG(ws.salary))', 'avgSalary')
            // 計算綜合評分 (簡單平均)
            .addSelect('(AVG(ws.environmentRating) + AVG(ws.teamAtmosphereRating)) / 2', 'rating') 
            .addSelect('AVG(ws.environmentRating)', 'env')
            .addSelect('AVG(ws.teamAtmosphereRating)', 'atm') 
            .where('company.id = :id', { id })
            .andWhere('ws.salaryUnit = :unit', { unit: 'MONTHLY' })
            .groupBy('company.id')
            .addGroupBy('company.name')
            .getRawOne();
        
        if (stats) {
            results.push({
                id: stats.id,
                name: stats.name,
                salary: parseInt(stats.avgSalary) || 0,
                rating: parseFloat(parseFloat(stats.rating).toFixed(1)) || 0, 
                wlb: 3.8 // 暫時保留固定值或改為從 overtimeRating 計算
            });
        }
    }
    return results;
  }
}