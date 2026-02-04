// Path: src/posts/posts.service.ts
import { Injectable, NotFoundException, ForbiddenException, BadRequestException, InternalServerErrorException, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm'; 
import { Post } from './entities/post.entity';
import { User } from '../users/entities/user.entity';
import { UserUnlock } from '../user-unlock/entities/user-unlock.entity'; 
import { Company } from '../companies/entities/company.entity';
import { CompaniesService } from '../companies/companies.service';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';

@Injectable()
export class PostsService {
  constructor(
    @InjectRepository(Post)
    private postsRepository: Repository<Post>,
    
    @InjectRepository(User)
    private usersRepository: Repository<User>,

    @InjectRepository(UserUnlock)
    private userUnlockRepository: Repository<UserUnlock>,

    private readonly companiesService: CompaniesService,
  ) {}

  private async getUserCurrentCoins(userId: number): Promise<number> {
    const user = await this.usersRepository.findOne({ 
        where: { id: userId },
        select: ['t_coins'] 
    });
    return Number(user?.t_coins ?? 0);
  }

  // 薪資計算輔助方法
  private calculateSalary(dto: any) {
    let totalAnnual = 0;
    const baseSalary = Number(dto.salary) || 0;
    const bonusVal = Number(dto.bonusAmount) || 0;
    const yearEndVal = Number(dto.yearEndBonusAmount) || 0;
    const config = dto.salaryConfig || {};

    if (dto.salaryUnit === 'ANNUAL') {
        if (config.annualIncludesAll) {
            totalAnnual = baseSalary;
        } else {
            totalAnnual = baseSalary + bonusVal + yearEndVal;
        }
    } else if (dto.salaryUnit === 'MONTHLY') {
        const annualBase = baseSalary * 12;
        const bonusTotal = config.bonusType === 'MONTH_COUNT' ? baseSalary * bonusVal : bonusVal;
        const yearEndTotal = config.yearEndType === 'MONTH_COUNT' ? baseSalary * yearEndVal : yearEndVal;
        totalAnnual = annualBase + bonusTotal + yearEndTotal;
    } else {
        totalAnnual = baseSalary * 8 * 22 * 12; 
    }

    return {
        calculatedAnnualSalary: Math.round(totalAnnual),
        calculatedAverageMonthlySalary: Math.round(totalAnnual / 12)
    };
  }

  // ==========================================
  // 1. 新增貼文 (修正金幣與回傳邏輯)
  // ==========================================
  async create(createPostDto: CreatePostDto, user: User) { 
    const { companyId, companyName, taxId, industry, salaryConfig, ...postData } = createPostDto as any; 

    let targetCompany: Company | null = null; 
    let extraCoins = 0; 
    const BASIC_REWARD = 20;

    if (companyId) {
        targetCompany = await this.companiesService.findOneById(companyId); 
    } 
    
    if (!targetCompany) {
        if (!companyName) throw new BadRequestException('必須提供公司名稱。');
        targetCompany = await this.companiesService.findOrCreate(companyName, taxId || null, industry || '' );

        if (targetCompany) {
            const isNewCompany = (new Date().getTime() - new Date(targetCompany.createdAt).getTime()) < 10000;
            if (isNewCompany) {
                extraCoins = 30; 
            }
        }
    }
    
    if (!targetCompany) throw new InternalServerErrorException('公司資料處理異常');

    const calculated = this.calculateSalary(createPostDto);
    const n = (val: any) => (val === '' || val === null || val === undefined) ? 0 : Number(val);

    const postEntity = this.postsRepository.create({
        ...postData,
        userId: user.id,
        companyId: targetCompany.id,
        salary: n(postData.salary),
        bonusAmount: n(postData.bonusAmount),
        yearEndBonusAmount: n(postData.yearEndBonusAmount),
        workYearsAtCompany: n(postData.workYearsAtCompany),
        totalWorkYears: n(postData.totalWorkYears),
        environmentRating: n(postData.environmentRating),
        hrRating: n(postData.hrRating),
        interviewContentRating: n(postData.interviewContentRating),
        replyEfficiencyRating: n(postData.replyEfficiencyRating),
        workloadRating: n(postData.workloadRating),
        overtimeRating: n(postData.overtimeRating),
        teamAtmosphereRating: n(postData.teamAtmosphereRating),
        managerStyleRating: n(postData.managerStyleRating),
        calculatedAnnualSalary: calculated.calculatedAnnualSalary,
        calculatedAverageMonthlySalary: calculated.calculatedAverageMonthlySalary,
        salaryStructure: salaryConfig
    });
    
    const result = await this.postsRepository.save(postEntity);
    const savedPost = Array.isArray(result) ? result[0] : result;

    const totalEarned = BASIC_REWARD + extraCoins;
    await this.usersRepository.increment({ id: user.id }, 't_coins', totalEarned);
    
    const finalBalance = await this.getUserCurrentCoins(user.id);

    return { 
        ...savedPost, 
        id: savedPost.id, 
        extraCoins,
        totalCoinsEarned: totalEarned,
        company: targetCompany,
        currentCoins: finalBalance, 
    };
  }

  // ==========================================
  // 2. 查詢列表 (最終修正版：完整回傳必要欄位)
  // ==========================================
  async findAll() {
    const posts = await this.postsRepository.find({
      relations: ['user', 'company'],
      // 🔥 這裡的欄位對應前端的 Post 介面，缺一不可
      select: {
        id: true,
        type: true,
        currentJobTitle: true,
        jobTitle: true,
        city: true,
        createdAt: true,
        salary: true,
        salaryUnit: true,
        calculatedAnnualSalary: true, // 年薪 (後端算好的)
        interviewStatus: true,
        
        // ✅ 必須解鎖這些欄位，前端才能顯示內文
        interviewExperience: true,
        workContent: true,
        
        // ✅ 必須解鎖這些，前端才能補算年薪
        bonusAmount: true,
        yearEndBonusAmount: true,
        salaryStructure: true,

        user: { id: true, nickname: true },
        company: { id: true, name: true }
      },
      order: { createdAt: 'DESC' },
      take: 20, 
    });

    return posts.map(post => ({
        ...post,
        companyName: post.company?.name || '未知公司',
        salary: Number(post.salary || 0),
        calculatedAnnualSalary: Number(post.calculatedAnnualSalary || 0),
        // 備用摘要 (若前端需要)
        excerpt: (post.interviewExperience || post.workContent || '').substring(0, 50),
    }));
  }

  // ==========================================
  // 3. 查看單一貼文
  // ==========================================
  async findOne(id: number, currentUser: any, shouldUnlock: boolean = false) {
    const post = await this.postsRepository.findOne({ 
        where: { id },
        relations: ['user', 'company'], 
    });

    if (!post) throw new NotFoundException(`找不到 ID 為 ${id} 的文章`);

    const currentUserId = currentUser ? Number(currentUser.id || currentUser.userId) : 0;
    const n = (val: any, def = 0) => (val === null || val === undefined) ? def : Number(val);

    const safePost = {
        ...post,
        companyId: post.company?.id || post.companyId, 
        companyName: post.company?.name || '未知公司',
        company: post.company || { id: 0, name: '未知公司', taxId: '', logoUrl: null, industry: '' },
        user: post.user || { id: 0, nickname: '未知使用者', jobTitle: '訪客' },
        salary: n(post.salary),
        workYearsAtCompany: n(post.workYearsAtCompany),
        totalWorkYears: n(post.totalWorkYears),
        calculatedAnnualSalary: n(post.calculatedAnnualSalary),
        calculatedAverageMonthlySalary: n(post.calculatedAverageMonthlySalary),
        environmentRating: n(post.environmentRating, 3),
        hrRating: n(post.hrRating, 3),
        interviewContentRating: n(post.interviewContentRating, 3),
        replyEfficiencyRating: n(post.replyEfficiencyRating, 3),
        workloadRating: n(post.workloadRating, 3),
        overtimeRating: n(post.overtimeRating, 3),
        teamAtmosphereRating: n(post.teamAtmosphereRating, 3),
        managerStyleRating: n(post.managerStyleRating, 3),
    };

    if (shouldUnlock && !currentUserId) throw new UnauthorizedException('請登入後再試');

    if (currentUserId && post.userId === currentUserId) {
        return { ...safePost, _isUnlocked: true, currentCoins: await this.getUserCurrentCoins(currentUserId) };
    }

    if (currentUserId) {
        const hasUnlocked = await this.userUnlockRepository.findOne({ where: { userId: currentUserId, postId: id } });
        if (hasUnlocked) return { ...safePost, _isUnlocked: true, currentCoins: await this.getUserCurrentCoins(currentUserId) };
    }

    if (shouldUnlock && currentUserId) {
        return await this.postsRepository.manager.transaction(async (manager) => {
            const user = await manager.findOne(User, { where: { id: currentUserId }, lock: { mode: 'pessimistic_write' } });
            if (!user) throw new NotFoundException('找不到使用者');

            const COST = 10;
            const currentCoins = Number(user.t_coins ?? 0);
            if (currentCoins < COST) throw new ForbiddenException('T幣不足');

            user.t_coins = currentCoins - COST;
            await manager.save(user);
            await manager.insert(UserUnlock, { userId: currentUserId, postId: id });

            return { ...safePost, _isUnlocked: true, currentCoins: user.t_coins };
        });
    }

    return {
        ...safePost,
        interviewExperience: null,
        workContent: null,
        advice: null,
        _isUnlocked: false, 
    };
  }

  async findByUserId(userId: number) {
    if (!userId) return []; 
    return this.postsRepository.find({
      where: { userId }, 
      order: { createdAt: 'DESC' },
      relations: ['company'], 
    });
  }

  async findUnlockedByUserId(userId: number) {
    if (!userId) return []; 
    const unlocks = await this.userUnlockRepository.find({
      where: { userId }, 
      order: { unlockedAt: 'DESC' }, 
    });
    if (unlocks.length === 0) return [];
    const postIds = unlocks.map(u => u.postId);
    return this.postsRepository.find({
      where: { id: In(postIds) },
      relations: ['company', 'user'], 
      order: { createdAt: 'DESC' },
    });
  }
  
  update(id: number, dto: UpdatePostDto) { return `Update #${id}`; }
  remove(id: number) { return `Remove #${id}`; }
}