// Path: src/companies/stats.service.ts
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Company } from './entities/company.entity';
import { WorkShare } from '../work-shares/entities/work-share.entity';
import { Interview } from '../interviews/entities/interview.entity';
import { Post } from '../posts/entities/post.entity';
import { TAIWAN_CITY_BASE_DATA } from '../stats/data/city-base-data';

@Injectable()
export class StatsService {
  constructor(
    @InjectRepository(Company)
    private companyRepo: Repository<Company>,

    @InjectRepository(WorkShare)
    private workShareRepo: Repository<WorkShare>,

    @InjectRepository(Interview)
    private interviewRepo: Repository<Interview>,

    @InjectRepository(Post)
    private postRepo: Repository<Post>,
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
  // 3. 全台縣市熱力圖（GOV baseline + 站內真實貼文混合）
  // ==========================================
  async getMapData() {
    const dbStats = await this.postRepo
      .createQueryBuilder('post')
      .select('post.city', 'city')
      .addSelect('COUNT(post.id)', 'postCount')
      .addSelect(
        "SUM(CASE WHEN post.type = 'INTERVIEW' THEN 1 ELSE 0 END)",
        'interviewCount',
      )
      .addSelect(
        "SUM(CASE WHEN post.type = 'WORK' THEN 1 ELSE 0 END)",
        'workCount',
      )
      .addSelect(
        'AVG(NULLIF(post.calculatedAnnualSalary, 0))',
        'avgSalary',
      )
      .where('post.city IS NOT NULL')
      .andWhere("post.city != ''")
      .groupBy('post.city')
      .getRawMany();

    const dbMap = new Map<
      string,
      { count: number; salary: number; interviews: number; works: number }
    >();
    dbStats.forEach((item) => {
      dbMap.set(item.city, {
        count: Number(item.postCount) || 0,
        salary: Number(item.avgSalary) || 0,
        interviews: Number(item.interviewCount) || 0,
        works: Number(item.workCount) || 0,
      });
    });

    const THRESHOLD = 5;

    return TAIWAN_CITY_BASE_DATA.map((base) => {
      // 城市名稱模糊比對（DB 可能存「台北市」，地圖檔用「臺北市」）
      const dbKey = Array.from(dbMap.keys()).find(
        (k) => k.replace('台', '臺') === base.name.replace('台', '臺'),
      );
      const real = dbKey ? dbMap.get(dbKey) : undefined;
      const usePlatform = real && real.count >= THRESHOLD && real.salary > 0;

      const finalSalary = usePlatform ? real!.salary : base.govAvgSalary;

      return {
        name: base.name,
        avgSalary: Math.round(finalSalary / 1000), // k 單位
        avgSalaryRaw: Math.round(finalSalary),
        companyCount: usePlatform
          ? real!.count + 50
          : base.companyCountBase,
        realPostCount: real?.count ?? 0,
        interviewCount: real?.interviews ?? 0,
        workCount: real?.works ?? 0,
        dominantIndustry: base.dominantIndustry,
        sourceType: usePlatform ? 'PLATFORM' : 'GOV',
      };
    });
  }

  // ==========================================
  // 4. 薪資百分位（求職戰情室用）
  // 依 jobTitle 聚合 Post.calculatedAverageMonthlySalary，回傳 P25/50/75/90
  // 樣本 < 5 筆視為資料不足
  // ==========================================
  async getSalaryPercentile(params: {
    jobTitle: string;
    yourSalary?: number;
    city?: string;
  }) {
    const { jobTitle, yourSalary, city } = params;
    const MIN_SAMPLE = 5;

    const qb = this.postRepo
      .createQueryBuilder('post')
      .select('COUNT(*)', 'sampleSize')
      .addSelect(
        'PERCENTILE_CONT(0.25) WITHIN GROUP (ORDER BY post.calculatedAverageMonthlySalary)',
        'p25',
      )
      .addSelect(
        'PERCENTILE_CONT(0.50) WITHIN GROUP (ORDER BY post.calculatedAverageMonthlySalary)',
        'p50',
      )
      .addSelect(
        'PERCENTILE_CONT(0.75) WITHIN GROUP (ORDER BY post.calculatedAverageMonthlySalary)',
        'p75',
      )
      .addSelect(
        'PERCENTILE_CONT(0.90) WITHIN GROUP (ORDER BY post.calculatedAverageMonthlySalary)',
        'p90',
      )
      .where('COALESCE(post.jobTitle, post.currentJobTitle) ILIKE :jobTitle', {
        jobTitle: `%${jobTitle}%`,
      })
      .andWhere('post.calculatedAverageMonthlySalary > 0');

    if (city) qb.andWhere('post.city = :city', { city });

    const row = await qb.getRawOne();
    const sampleSize = Number(row?.sampleSize ?? 0);

    if (sampleSize < MIN_SAMPLE) {
      return {
        jobTitle,
        sampleSize,
        sufficient: false,
        message: '資料不足，貢獻一筆心得即可解鎖個人化分析',
      };
    }

    const p25 = Math.round(Number(row.p25));
    const p50 = Math.round(Number(row.p50));
    const p75 = Math.round(Number(row.p75));
    const p90 = Math.round(Number(row.p90));

    let yourPercentile: number | null = null;
    if (typeof yourSalary === 'number' && yourSalary > 0) {
      const rankRow = await this.postRepo
        .createQueryBuilder('post')
        .select(
          'SUM(CASE WHEN post.calculatedAverageMonthlySalary <= :yourSalary THEN 1 ELSE 0 END)::float / COUNT(*)::float',
          'percentile',
        )
        .where('COALESCE(post.jobTitle, post.currentJobTitle) ILIKE :jobTitle', {
          jobTitle: `%${jobTitle}%`,
        })
        .andWhere('post.calculatedAverageMonthlySalary > 0')
        .setParameter('yourSalary', yourSalary)
        .getRawOne();
      yourPercentile = Number(rankRow?.percentile ?? 0);
    }

    return {
      jobTitle,
      sampleSize,
      sufficient: true,
      p25,
      p50,
      p75,
      p90,
      yourPercentile,
      currency: 'TWD/month',
    };
  }

  // ==========================================
  // 5. 轉職路徑（求職戰情室用）
  // 對每個 user 取其 Post 序列，用 LAG 找出 jobTitle 變化
  // 樣本門檻：fromJobTitle 總轉職數 < 10 視為不足；單一目標 < 3 隱藏（隱私）
  // ==========================================
  async getCareerTransitions(fromJobTitle: string) {
    const MIN_TOTAL = 10;
    const MIN_PER_TARGET = 3;

    // CTE：每筆 post 帶上同 user 的「上一個 jobTitle」
    const sql = `
      WITH ordered AS (
        SELECT
          p."userId" AS user_id,
          COALESCE(p."jobTitle", p."currentJobTitle") AS job_title,
          p."calculatedAverageMonthlySalary" AS salary,
          LAG(COALESCE(p."jobTitle", p."currentJobTitle"))
            OVER (PARTITION BY p."userId" ORDER BY p."createdAt") AS prev_job_title
        FROM posts p
        WHERE COALESCE(p."jobTitle", p."currentJobTitle") IS NOT NULL
          AND COALESCE(p."jobTitle", p."currentJobTitle") <> ''
      ),
      transitions AS (
        SELECT job_title AS target, salary
        FROM ordered
        WHERE prev_job_title ILIKE $1
          AND job_title <> prev_job_title
      )
      SELECT
        target,
        COUNT(*)::int AS cnt,
        PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY salary) AS p50_salary
      FROM transitions
      WHERE salary > 0
      GROUP BY target
      ORDER BY cnt DESC
    `;

    const rows: { target: string; cnt: number; p50_salary: string | null }[] =
      await this.postRepo.query(sql, [`%${fromJobTitle}%`]);

    const total = rows.reduce((sum, r) => sum + r.cnt, 0);

    if (total < MIN_TOTAL) {
      return {
        fromJobTitle,
        sampleSize: total,
        sufficient: false,
        transitions: [],
        message: '資料不足，貢獻你的職涯路徑可幫助後人',
      };
    }

    const transitions = rows
      .filter((r) => r.cnt >= MIN_PER_TARGET)
      .map((r) => ({
        target: r.target,
        percent: Math.round((r.cnt / total) * 100),
        p50Salary: r.p50_salary ? Math.round(Number(r.p50_salary)) : null,
        sampleSize: r.cnt,
      }));

    return {
      fromJobTitle,
      sampleSize: total,
      sufficient: true,
      transitions,
    };
  }

  // ==========================================
  // 6. 取得兩間公司 PK 數據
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