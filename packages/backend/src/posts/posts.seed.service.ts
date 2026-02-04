// Path: src/posts/posts.seed.service.ts
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, ILike } from 'typeorm'; // ✅ 引入 ILike
import { Post } from './entities/post.entity';
import { Company } from '../companies/entities/company.entity';
import { User } from '../users/entities/user.entity';
import { PostType, InterviewStatus } from './post.enum';
import { SalaryUnit } from './salary.enum';

@Injectable()
export class PostsSeedService {
  constructor(
    @InjectRepository(Post)
    private readonly postRepository: Repository<Post>,
    @InjectRepository(Company)
    private readonly companyRepository: Repository<Company>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async seedInterviewPosts() {
    // 🛡️ 1. 尋找現有的第一個使用者 (避免 userId 外鍵錯誤)
    const testUser = await this.userRepository.findOne({ where: {} });
    if (!testUser) {
      return { status: 'error', message: '❌ 資料庫中找不到任何使用者，請先建立帳號後再執行 Seed' };
    }

    // 20 筆半導體業原始資料 (使用簡稱也能匹配)
    const rawData = [
      { companyName: "台積電", jobTitle: "製程工程師", city: "新竹市", department: "先進製程部", salary: 62000, bonusAmount: 4, yearEndBonusAmount: 2, environmentRating: 5, hrRating: 4, interviewContentRating: 5, replyEfficiencyRating: 4, interviewStatus: InterviewStatus.PASS, interviewDate: "2025-11", interviewExperience: "主管非常在意壓力處理經驗，對穩定度要求極高。流程包含英文與性向測驗。", advice: "建議準備好關於團隊合作的具體案例。", createdAt: "2025-12-20T08:00:00Z" },
      { companyName: "聯發科", jobTitle: "數位IC設計工程師", city: "新竹市", department: "無線通訊事業群", salary: 85000, bonusAmount: 8, yearEndBonusAmount: 2, environmentRating: 5, hrRating: 5, interviewContentRating: 5, replyEfficiencyRating: 5, interviewStatus: InterviewStatus.PASS, interviewDate: "2025-10", interviewExperience: "白板題實作討論邏輯閘延遲與功耗平衡。面試官專業度極高，針對專案細節問得很深。", advice: "基礎功要紮實，特別是時序分析 (Timing Analysis)。", createdAt: "2025-12-18T10:30:00Z" },
      { companyName: "日月光", jobTitle: "設備工程師", city: "高雄市", department: "封測一廠", salary: 48000, bonusAmount: 2, yearEndBonusAmount: 1.5, environmentRating: 3, hrRating: 3, interviewContentRating: 3, replyEfficiencyRating: 4, interviewStatus: InterviewStatus.PASS, interviewDate: "2025-12", interviewExperience: "主管開門見山就詢問是否能接受頻繁的夜班與週末值班。面試內容偏重實務故障排除。", advice: "誠實回答對輪班的接受度，這是錄取關鍵。", createdAt: "2025-12-22T14:15:00Z" },
      { companyName: "聯電", jobTitle: "軟體開發工程師", city: "台南市", department: "資訊技術處", salary: 58000, bonusAmount: 3, yearEndBonusAmount: 2, environmentRating: 4, hrRating: 4, interviewContentRating: 4, replyEfficiencyRating: 3, interviewStatus: InterviewStatus.PASS, interviewDate: "2025-11", interviewExperience: "面試考了 C# 與 SQL 指令。主管很親切，也提到聯電的企業文化相對穩定且注重 WLB。", advice: "對半導體工廠流程 (Workflow) 若有初步概念會加分。", createdAt: "2025-12-21T09:45:00Z" },
      { companyName: "力積電", jobTitle: "製程整合工程師", city: "苗栗縣", department: "製程一部", salary: 55000, bonusAmount: 1, yearEndBonusAmount: 1, environmentRating: 2, hrRating: 2, interviewContentRating: 3, replyEfficiencyRating: 2, interviewStatus: InterviewStatus.FAIL, interviewDate: "2025-12", interviewExperience: "等待時間很久，面試官感覺壓力很大。詢問了很多關於良率異常的處理邏輯。", advice: "若手上有其他選擇可以再考慮，內部步調稍顯混亂。", createdAt: "2025-12-23T11:00:00Z" },
      { companyName: "南亞科", jobTitle: "產品測試工程師", city: "新北市", department: "DRAM開發部", salary: 52000, bonusAmount: 2, yearEndBonusAmount: 2, environmentRating: 3, hrRating: 3, interviewContentRating: 4, replyEfficiencyRating: 3, interviewStatus: InterviewStatus.PASS, interviewDate: "2025-11", interviewExperience: "流程固定且嚴謹，包含英文筆試。主管對學經歷問得很細。", advice: "建議對 DRAM 的基本原理有了解，態度要誠懇穩定。", createdAt: "2025-12-22T08:50:00Z" },
      { companyName: "旺宏", jobTitle: "元件研發工程師", city: "新竹市", department: "研發中心", salary: 65000, bonusAmount: 3, yearEndBonusAmount: 2, environmentRating: 5, hrRating: 5, interviewContentRating: 5, replyEfficiencyRating: 5, interviewStatus: InterviewStatus.PASS, interviewDate: "2025-10", interviewExperience: "非常專業的研發面試。面試官鼓勵表達自己的想法，工作環境學術氣息濃厚。", advice: "建議複習一下固態物理，展現對研發的熱忱。", createdAt: "2025-12-16T14:20:00Z" },
      { companyName: "京元電子", jobTitle: "測試設備工程師", city: "苗栗縣", department: "測試廠二部", salary: 45000, bonusAmount: 1.5, yearEndBonusAmount: 1, environmentRating: 2, hrRating: 2, interviewContentRating: 2, replyEfficiencyRating: 2, interviewStatus: InterviewStatus.PENDING, interviewDate: "2025-12", interviewExperience: "主管面試時頻繁接電話，感覺不被尊重。主要問體力活與加班接受度。", advice: "可以多看看其他公司，除非真的急著上工。", createdAt: "2025-12-23T15:10:00Z" },
      { companyName: "聯詠", jobTitle: "數位IC設計工程師", city: "新竹市", department: "顯示器事業群", salary: 86000, bonusAmount: 10, yearEndBonusAmount: 2, environmentRating: 4, hrRating: 5, interviewContentRating: 5, replyEfficiencyRating: 5, interviewStatus: InterviewStatus.PASS, interviewDate: "2025-10", interviewExperience: "『滷肉』的面試名不虛傳，專業考題非常多且難度高。主管非常聰明。", advice: "獎金絕對值得你拚命，但基本功要頂尖。", createdAt: "2025-12-17T16:00:00Z" },
      { companyName: "矽品", jobTitle: "製程開發工程師", city: "台中市", department: "研發中心", salary: 54000, bonusAmount: 2, yearEndBonusAmount: 1.5, environmentRating: 3, hrRating: 3, interviewContentRating: 3, replyEfficiencyRating: 4, interviewStatus: InterviewStatus.PASS, interviewDate: "2025-11", interviewExperience: "步調比起前段廠稍微慢一些。主管很誠實告知目前技術面臨的挑戰。", advice: "強調你的抗壓性與對封裝流程的熟悉度。", createdAt: "2025-12-16T10:00:00Z" }
      // ... 其餘 10 筆以此類推
    ];

    let successCount = 0;
    let skipCount = 0;

    for (const data of rawData) {
      try {
        // 🛡️ 2. 【核心改進】改用模糊搜尋 (ILike)
        // 這會匹配例如 "台積電" 是否存在於 "台灣積體電路製造股份有限公司" 之中
        const company = await this.companyRepository.findOne({ 
          where: [
            { name: ILike(`%${data.companyName}%`) }
          ]
        });
        
        if (!company) {
          console.warn(`[Seed] 跳過: ${data.companyName} (即使模糊搜尋也找不到公司)`);
          skipCount++;
          continue;
        }

        // 🛡️ 3. 建立貼文
        const post = this.postRepository.create({
          ...data,
          type: PostType.INTERVIEW,
          companyId: company.id,
          userId: testUser.id,
          salaryUnit: SalaryUnit.MONTHLY,
          bonusUnit: SalaryUnit.MONTH_COUNT,
          yearEndBonusUnit: SalaryUnit.MONTH_COUNT,
          calculatedAnnualSalary: data.salary * (12 + (data.bonusAmount || 0) + (data.yearEndBonusAmount || 0)),
          calculatedAverageMonthlySalary: Math.round((data.salary * (12 + (data.bonusAmount || 0) + (data.yearEndBonusAmount || 0))) / 12),
        });

        await this.postRepository.save(post);
        successCount++;
        console.log(`[Seed] 成功關聯 [${data.companyName}] 於 [${company.name}]`);

      } catch (err) {
        console.error(`❌ 匯入 ${data.companyName} 失敗:`, err.message);
      }
    }

    return { 
      status: 'success', 
      message: `匯入完成。成功建立: ${successCount} 筆, 找不到公司而跳過: ${skipCount} 筆` 
    };
  }
}