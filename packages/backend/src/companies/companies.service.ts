// Path: src/companies/companies.service.ts
import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { Company } from './entities/company.entity';
import { Interview } from '../interviews/entities/interview.entity';
import { WorkShare } from '../work-shares/entities/work-share.entity';

export class CreateCompanyDto {
  name: string;
  taxId?: string;
  industry?: string;
  capital?: number;
  address?: string;
  websiteUrl?: string;
  createdById?: number;
}

export interface FindAllOptions {
  page: number;
  limit: number;
  industry?: string;
  keyword?: string;
}

export type CompanySort = 'popular' | 'rating' | 'salary' | 'newest';

export interface FindListOptions {
  page: number;
  limit: number;
  industries?: string[];
  keyword?: string;
  minRating?: number;
  sort?: CompanySort;
}

export interface IndustryFacet {
  industry: string;
  count: number;
}

export interface CompanySearchResult {
  name: string;
  taxId: string;
  industry?: string;
  source: 'LOCAL'; 
  id?: number; 
}

@Injectable()
export class CompaniesService {
  private readonly logger = new Logger(CompaniesService.name);

  constructor(
    @InjectRepository(Company)
    private companyRepo: Repository<Company>,

    @InjectRepository(Interview)
    private interviewRepo: Repository<Interview>,

    @InjectRepository(WorkShare)
    private workShareRepo: Repository<WorkShare>,
  ) {}

  // ==========================================
  // 1. [主列表] 取得公司列表 (支援分頁、產業篩選、關鍵字)
  // ==========================================
  async findAll(options: FindAllOptions) {
    const { page = 1, limit = 20, industry, keyword } = options;
    const skip = (page - 1) * limit;

    const queryBuilder = this.companyRepo.createQueryBuilder('company');

    // 支援產業別模糊搜尋 (例如輸入 "半導體" 也能找到 "半導體業")
    if (industry) {
      queryBuilder.andWhere('company.industry LIKE :industry', { industry: `%${industry}%` });
    }

    if (keyword) {
      queryBuilder.andWhere(
        '(company.name LIKE :keyword OR company.taxId LIKE :keyword)',
        { keyword: `%${keyword}%` }
      );
    }

    // 優先依資本額排序 (讓知名大公司排在前面)，其次依建立時間
    queryBuilder.orderBy('company.capital', 'DESC');
    queryBuilder.addOrderBy('company.createdAt', 'DESC');
    
    queryBuilder.skip(skip).take(limit);

    const [data, total] = await queryBuilder.getManyAndCount();

    return {
      data,
      meta: {
        total,
        page,
        lastPage: Math.ceil(total / limit),
        limit,
      },
    };
  }

  // ==========================================
  // 1b. [Phase 2 列表] 帶聚合評分/薪資的可篩選列表
  // ==========================================
  async findListWithStats(options: FindListOptions) {
    const {
      page = 1,
      limit = 12,
      industries = [],
      keyword,
      minRating = 0,
      sort = 'popular',
    } = options;
    const skip = (page - 1) * limit;

    const base = this.companyRepo
      .createQueryBuilder('company')
      .leftJoin('company.workShares', 'ws', 'ws.salaryUnit = :unit', { unit: 'MONTHLY' })
      .select([
        'company.id AS id',
        'company.name AS name',
        'company.industry AS industry',
        'company.capital AS capital',
        'company.reviewCount AS "reviewCount"',
      ])
      .addSelect('COALESCE(ROUND(AVG(ws.salary)), 0)', 'avgSalary')
      .addSelect('COALESCE(AVG(ws.environmentRating), 0)', 'avgEnv')
      .addSelect('COALESCE(AVG(ws.workloadRating), 0)', 'avgWorkload')
      .addSelect('COALESCE(AVG(ws.overtimeRating), 0)', 'avgOvertime')
      .addSelect('COALESCE(AVG(ws.teamAtmosphereRating), 0)', 'avgAtmosphere')
      .addSelect('COALESCE(AVG(ws.managerStyleRating), 0)', 'avgManager')
      .groupBy('company.id');

    if (industries.length) {
      base.andWhere('company.industry IN (:...industries)', { industries });
    }

    if (keyword) {
      base.andWhere('(company.name LIKE :kw OR company.taxId LIKE :kw)', {
        kw: `%${keyword}%`,
      });
    }

    // sort
    switch (sort) {
      case 'rating':
        // 平均評分排序 — 需用 HAVING 過濾 minRating
        base.orderBy(
          '(COALESCE(AVG(ws.environmentRating), 0) + COALESCE(AVG(ws.workloadRating), 0) + COALESCE(AVG(ws.overtimeRating), 0) + COALESCE(AVG(ws.teamAtmosphereRating), 0) + COALESCE(AVG(ws.managerStyleRating), 0)) / 5',
          'DESC',
        );
        break;
      case 'salary':
        base.orderBy('"avgSalary"', 'DESC');
        break;
      case 'newest':
        base.orderBy('company.createdAt', 'DESC');
        break;
      case 'popular':
      default:
        base.orderBy('company.reviewCount', 'DESC').addOrderBy('company.capital', 'DESC');
    }

    if (minRating > 0) {
      base.having(
        '((COALESCE(AVG(ws.environmentRating), 0) + COALESCE(AVG(ws.workloadRating), 0) + COALESCE(AVG(ws.overtimeRating), 0) + COALESCE(AVG(ws.teamAtmosphereRating), 0) + COALESCE(AVG(ws.managerStyleRating), 0)) / 5) >= :minRating',
        { minRating },
      );
    }

    // 取 total（同條件，去掉 take/skip）
    const countQuery = base.clone();
    const rawCount = await countQuery.getRawMany();
    const total = rawCount.length;

    base.offset(skip).limit(limit);

    const raw = await base.getRawMany();

    const data = raw.map((item) => {
      const ratings = [
        parseFloat(item.avgEnv),
        parseFloat(item.avgWorkload),
        parseFloat(item.avgOvertime),
        parseFloat(item.avgAtmosphere),
        parseFloat(item.avgManager),
      ].filter((v) => !isNaN(v) && v > 0);

      const overallRating =
        ratings.length > 0
          ? Number((ratings.reduce((a, b) => a + b, 0) / ratings.length).toFixed(1))
          : 0;

      // 薪資滿意度 = 工作量與加班評分的綜合 (越高越輕鬆) → 視覺化用
      const wlbScore =
        ratings.length > 0
          ? Math.round(
              ((parseFloat(item.avgWorkload) + parseFloat(item.avgOvertime)) / 2 / 5) * 100,
            )
          : 0;

      return {
        id: item.id,
        name: item.name,
        industry: item.industry,
        reviewCount: parseInt(item.reviewCount) || 0,
        avgSalary: Math.round(parseFloat(item.avgSalary) || 0),
        overallRating,
        salarySatisfaction: wlbScore, // 0-100，僅供 UI 視覺化
      };
    });

    return {
      data,
      meta: {
        total,
        page,
        lastPage: Math.ceil(total / limit) || 1,
        limit,
      },
    };
  }

  // ==========================================
  // 1c. 取得產業列表 + 各產業公司數 (filter facet 用)
  // ==========================================
  async getIndustryFacets(): Promise<IndustryFacet[]> {
    const rows = await this.companyRepo
      .createQueryBuilder('company')
      .select('company.industry', 'industry')
      .addSelect('COUNT(*)', 'count')
      .where("company.industry IS NOT NULL AND company.industry <> ''")
      .groupBy('company.industry')
      .orderBy('count', 'DESC')
      .limit(20)
      .getRawMany();

    return rows.map((r) => ({
      industry: r.industry,
      count: parseInt(r.count, 10) || 0,
    }));
  }

  // ==========================================
  // 2. 查詢高薪/熱門公司排行 (核心聚合邏輯)
  // ==========================================
  async findTopSalary(industry?: string, sortBy: 'SALARY' | 'REVIEW_COUNT' = 'SALARY') {
    if (industry) {
      this.logger.log(`🔍 正在計算排行，產業限制: "${industry}"`);
    }

    const query = this.companyRepo.createQueryBuilder('company')
      .leftJoin(
        'company.workShares', 
        'ws', 
        'ws.salaryUnit = :unit', 
        { unit: 'MONTHLY' }
      )
      .select([
        'company.id AS id',
        'company.name AS name',
        'company.industry AS industry',
        'company.reviewCount AS "reviewCount"',
        'company.capital AS capital'
      ])
      // 薪資與獎金統計 (處理 NULL)
      .addSelect('COALESCE(ROUND(AVG(ws.salary)), 0)', 'avgSalary')
      .addSelect('COALESCE(ROUND(AVG(ws.salary * (COALESCE(ws.bonusAmount, 0) + COALESCE(ws.yearEndBonusAmount, 0)))), 0)', 'avgBonus')
      // 五大維度評分
      .addSelect('COALESCE(AVG(ws.environmentRating), 0)', 'avgEnv')
      .addSelect('COALESCE(AVG(ws.workloadRating), 0)', 'avgWorkload')
      .addSelect('COALESCE(AVG(ws.overtimeRating), 0)', 'avgOvertime')
      .addSelect('COALESCE(AVG(ws.teamAtmosphereRating), 0)', 'avgAtmosphere')
      .addSelect('COALESCE(AVG(ws.managerStyleRating), 0)', 'avgManager');

    if (industry) {
      query.where('company.industry LIKE :industry', { industry: `%${industry}%` });
    }

    query.groupBy('company.id');

    // 排序邏輯
    if (sortBy === 'SALARY') {
      query.orderBy('"avgSalary"', 'DESC');
      query.addOrderBy('company.capital', 'DESC'); // 權重補償：薪資相同時，大公司在前
    } else {
      query.orderBy('company.reviewCount', 'DESC');
      query.addOrderBy('company.capital', 'DESC');
    }

    query.take(20); 

    const rawData = await query.getRawMany();
    
    return rawData.map(item => {
      const ratings = [
        parseFloat(item.avgEnv),
        parseFloat(item.avgWorkload),
        parseFloat(item.avgOvertime),
        parseFloat(item.avgAtmosphere),
        parseFloat(item.avgManager),
      ].filter(v => !isNaN(v) && v > 0);

      const overallRating = ratings.length > 0 
        ? (ratings.reduce((a, b) => a + b, 0) / ratings.length).toFixed(1)
        : "0.0";

      return {
        id: item.id,
        name: item.name,
        industry: item.industry,
        reviewCount: parseInt(item.reviewCount) || 0,
        avgSalary: Math.round(parseFloat(item.avgSalary) || 0),
        avgBonus: Math.round(parseFloat(item.avgBonus) || 0),
        overallRating: parseFloat(overallRating)
      };
    });
  }

  // ==========================================
  // 3. 搜尋公司 (Autocomplete 用)
  // ==========================================
  async search(keyword: string): Promise<{ source: 'LOCAL' | 'NONE', data: CompanySearchResult[] }> {
    if (!keyword || keyword.length < 1) {
      return { source: 'NONE', data: [] }; 
    }
    
    const localResults = await this.companyRepo.find({ 
      where: [
        { name: Like(`%${keyword}%`) },
        { taxId: Like(`${keyword}%`) },
        { industry: Like(`%${keyword}%`) }
      ],
      select: ['id', 'name', 'taxId', 'industry', 'capital'], 
      take: 10,
      order: { capital: 'DESC' } // 搜尋結果讓大型企業優先顯示
    });

    if (localResults.length > 0) {
      const localDataWithSource: CompanySearchResult[] = localResults.map(c => ({
        name: c.name,
        taxId: c.taxId,
        industry: c.industry || '',
        id: c.id,
        source: 'LOCAL',
      }));
      return { source: 'LOCAL', data: localDataWithSource };
    }

    return { source: 'NONE', data: [] }; 
  }
  
  // ==========================================
  // 4. 基礎 CRUD
  // ==========================================
  async findOneById(companyId: number): Promise<Company | null> {
    return this.companyRepo.findOneBy({ id: companyId });
  }

  async findOrCreate(name: string, taxId: string | null, industry: string): Promise<Company> {
    if (taxId && taxId.length === 8) {
      const existingByTaxId = await this.companyRepo.findOne({ where: { taxId } });
      if (existingByTaxId) return existingByTaxId;
    }

    const cleanName = name.trim();
    const existingByName = await this.companyRepo.findOne({ where: { name: cleanName } });
    
    if (existingByName) {
      if (taxId && !existingByName.taxId) {
        existingByName.taxId = taxId;
        if (industry) existingByName.industry = industry;
        return this.companyRepo.save(existingByName);
      }
      return existingByName;
    }

    const newCompany = this.companyRepo.create({
      name: cleanName,
      taxId: taxId || undefined, 
      industry: industry || '',
      createdById: 0 
    });
    return await this.companyRepo.save(newCompany);
  }

  async createCompany(dto: CreateCompanyDto): Promise<Company> {
    return this.findOrCreate(dto.name, dto.taxId || null, dto.industry || '');
  }

  // ==========================================
  // 5. 取得公司詳情與深度統計數據
  // ==========================================
  async findOneWithStats(id: number) {
    const company = await this.companyRepo.findOne({ where: { id } });
    if (!company) {
      throw new NotFoundException(`找不到 ID 為 ${id} 的公司`);
    }

    const [interviews, workShares] = await Promise.all([
      this.interviewRepo.find({
        where: { companyId: id },
        relations: ['user'],
        order: { createdAt: 'DESC' }
      }),
      this.workShareRepo.find({
        where: { companyId: id },
        relations: ['user'],
        order: { createdAt: 'DESC' }
      })
    ]);

    const combinedPosts = [
      ...interviews.map(i => ({ ...i, type: 'INTERVIEW' })),
      ...workShares.map(w => ({ ...w, type: 'WORK' }))
    ];

    // --- 統計計算 ---
    let totalSalary = 0;
    let totalBonusValue = 0; 
    let salaryCount = 0;
    let passCount = 0;
    let interviewCount = 0;

    const rSum = { env: 0, work: 0, ot: 0, atm: 0, mgr: 0, hr: 0, int: 0 };
    const rCnt = { env: 0, work: 0, ot: 0, atm: 0, mgr: 0, hr: 0, int: 0 };

    combinedPosts.forEach((post: any) => {
      // 薪資計算
      if (post.salary > 0 && post.salaryUnit === 'MONTHLY') {
        totalSalary += post.salary;
        const bonusMonths = (post.bonusAmount || 0) + (post.yearEndBonusAmount || 0);
        totalBonusValue += (bonusMonths * post.salary);
        salaryCount++;
      }
      
      // 分類評分累加
      if (post.type === 'INTERVIEW') {
        interviewCount++;
        if (['PASSED', 'OFFER_RECEIVED', 'PASS', 'OFFER'].includes(post.interviewStatus)) {
          passCount++;
        }
        if (post.hrRating) { rSum.hr += post.hrRating; rCnt.hr++; }
        if (post.interviewContentRating) { rSum.int += post.interviewContentRating; rCnt.int++; }
      }
      
      if (post.type === 'WORK') {
        if (post.workloadRating) { rSum.work += post.workloadRating; rCnt.work++; }
        if (post.overtimeRating) { rSum.ot += post.overtimeRating; rCnt.ot++; }
        if (post.teamAtmosphereRating) { rSum.atm += post.teamAtmosphereRating; rCnt.atm++; }
        if (post.managerStyleRating) { rSum.mgr += post.managerStyleRating; rCnt.mgr++; }
      }
      
      if (post.environmentRating) { rSum.env += post.environmentRating; rCnt.env++; }
    });

    const calcAvg = (sum: number, count: number) => count > 0 ? Number((sum / count).toFixed(1)) : 0;

    const stats = {
      avgSalary: salaryCount > 0 ? Math.round(totalSalary / salaryCount) : 0,
      avgBonus: salaryCount > 0 ? Math.round(totalBonusValue / salaryCount) : 0,
      salaryDataPoints: salaryCount,
      passRate: interviewCount > 0 ? Math.round((passCount / interviewCount) * 100) : 0,
      interviewCount: interviewCount,
      ratings: {
        environment: calcAvg(rSum.env, rCnt.env),
        hr: calcAvg(rSum.hr, rCnt.hr),
        interview: calcAvg(rSum.int, rCnt.int),
        workload: calcAvg(rSum.work, rCnt.work),
        overtime: calcAvg(rSum.ot, rCnt.ot),
        atmosphere: calcAvg(rSum.atm, rCnt.atm),
        manager: calcAvg(rSum.mgr, rCnt.mgr),
      },
      overallRating: 0
    };

    const validRatings = Object.values(stats.ratings).filter(r => r > 0);
    stats.overallRating = validRatings.length > 0 
      ? Number((validRatings.reduce((a, b) => a + b, 0) / validRatings.length).toFixed(1)) 
      : 0;

    // 自動更新 reviewCount 快取
    if (company.reviewCount !== combinedPosts.length) {
      await this.companyRepo.update(id, { reviewCount: combinedPosts.length });
    }

    return {
      ...company,
      stats,
      interviews: interviews.map(p => ({
        ...p,
        interviewExperience: p.interviewExperience ? p.interviewExperience.substring(0, 80) + '...' : null,
      })),
      workShares: workShares.map(p => ({
        ...p,
        workContent: p.workContent ? p.workContent.substring(0, 80) + '...' : null,
      }))
    };
  }
}