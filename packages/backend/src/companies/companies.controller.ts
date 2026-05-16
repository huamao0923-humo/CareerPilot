// Path: src/companies/companies.controller.ts
import { 
  Controller, 
  Get, 
  Post, 
  Body, 
  Param, 
  Query, 
  NotFoundException, 
  BadRequestException,
  DefaultValuePipe, 
  ParseIntPipe 
} from '@nestjs/common';
import { CompaniesService, CompanySort } from './companies.service';
import { CreateCompanyDto } from './dto/create-company.dto'; // 建議將 DTO 獨立檔案
import { GovernmentDataService } from './government-data.service';
import { Public } from '../auth/decorators/public.decorator'; 

@Controller('companies')
export class CompaniesController {
  constructor(
    private readonly companiesService: CompaniesService,
    private readonly governmentDataService: GovernmentDataService,
  ) {}

  // ==========================================
  // 🔥 1. [政府資料] 手動觸發匯入 (需權限)
  // ==========================================
  @Get('import-gov-data')
  async importGovData(
    @Query('keyword') keyword: string,
    @Query('category') category: string 
  ) {
    if (!keyword) {
      throw new BadRequestException('請提供 keyword 參數');
    }
    return this.governmentDataService.importCompaniesByKeyword(keyword, category);
  }

  // ==========================================
  // 🏆 2. [排行榜] 熱門公司 (公開)
  // ==========================================
  @Public()
  @Get('rankings/hot')
  async getHotRankings(@Query('industry') industry?: string) {
    return this.companiesService.findTopSalary(industry, 'REVIEW_COUNT');
  }

  // ==========================================
  // 💰 3. [排行榜] 高薪企業 (公開)
  // ==========================================
  @Public()
  @Get('rankings/high-salary')
  async getHighSalaryRankings(@Query('industry') industry?: string) {
    return this.companiesService.findTopSalary(industry, 'SALARY');
  }

  // ==========================================
  // 👴 4. [Legacy] 舊版相容 (公開)
  // ==========================================
  @Public()
  @Get('top-salary')
  async findTopSalaryLegacy(@Query('industry') industry?: string) {
    return this.companiesService.findTopSalary(industry, 'SALARY');
  }

  // ==========================================
  // 📋 4b. [Phase 2 列表] 多條件公司列表 (含聚合評分/薪資)
  // ==========================================
  @Public()
  @Get('list')
  async findList(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(12), ParseIntPipe) limit: number,
    @Query('industries') industries?: string,
    @Query('keyword') keyword?: string,
    @Query('minRating') minRatingRaw?: string,
    @Query('sort') sort?: string,
  ) {
    const minRating = minRatingRaw ? parseFloat(minRatingRaw) : 0;
    const sortVal: CompanySort = (['popular', 'rating', 'salary', 'newest'] as const).includes(
      sort as CompanySort,
    )
      ? (sort as CompanySort)
      : 'popular';

    return this.companiesService.findListWithStats({
      page,
      limit,
      industries: industries ? industries.split(',').filter(Boolean) : [],
      keyword,
      minRating,
      sort: sortVal,
    });
  }

  // ==========================================
  // 🏷️ 4c. [Filter facet] 產業列表 + 各產業公司數
  // ==========================================
  @Public()
  @Get('industries')
  async industries() {
    return this.companiesService.getIndustryFacets();
  }

  // ==========================================
  // 🔍 5. [即時搜尋] Autocomplete (公開)
  // ==========================================
  @Public()
  @Get('search')
  async search(@Query('q') q: string, @Query('keyword') keyword: string) {
    const queryTerm = q || keyword;
    
    if (!queryTerm || queryTerm.length < 1) {
      return []; 
    }
    
    const result = await this.companiesService.search(queryTerm); 
    
    // 統一回傳格式，方便前端處理
    if (result && Array.isArray(result.data)) {
      return result.data;
    }
    return result || [];
  }

  // ==========================================
  // 📝 6. [建立] 新增公司 (需登入)
  // ==========================================
  @Post()
  create(@Body() createCompanyDto: CreateCompanyDto) {
    return this.companiesService.createCompany(createCompanyDto);
  }

  // ==========================================
  // 📄 7. [主列表] 取得公司列表 (公開)
  // ==========================================
  @Public()
  @Get()
  async findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
    @Query('industry') industry?: string,
    @Query('keyword') keyword?: string,
  ) {
    return this.companiesService.findAll({ 
      page, 
      limit, 
      industry, 
      keyword 
    });
  }

  // ==========================================
  // ℹ️ 8. [詳情] 取得單一公司詳情 (公開)
  // ==========================================
  @Public()
  @Get(':id')
  async findOne(@Param('id') id: string) {
    const companyId = Number(id);

    if (Number.isNaN(companyId)) {
        throw new BadRequestException('無效的公司 ID');
    }

    const company = await this.companiesService.findOneWithStats(companyId);
    
    if (!company) {
      throw new NotFoundException(`找不到 ID 為 ${id} 的公司`);
    }
    return company;
  }
}