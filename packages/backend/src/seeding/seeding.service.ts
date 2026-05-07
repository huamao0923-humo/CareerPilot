// src/seeding/seeding.service.ts
import { Injectable } from '@nestjs/common';
import { PostsService } from '../posts/posts.service';
import { CompaniesService } from '../companies/companies.service';
import { User } from '../users/entities/user.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

@Injectable()
export class SeedingService {
  constructor(
    private readonly postsService: PostsService,
    private readonly companiesService: CompaniesService,
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
  ) {}

  private readonly workTargetData = [
    {
      industry: "半導體業",
      baseSalaryRange: [65000, 120000],
      companies: [
        { name: "台灣積體電路製造股份有限公司", taxId: "22099131" },
        { name: "聯發科技股份有限公司", taxId: "59250375" }
      ],
      keywords: ["晶圓代工", "良率提升", "EUV技術", "分紅制度", "高壓環境", "製程研發"]
    },
    {
      industry: "金融業",
      baseSalaryRange: [42000, 75000],
      companies: [
        { name: "中國信託商業銀行股份有限公司", taxId: "03051801" },
        { name: "富邦金融控股股份有限公司", taxId: "80327918" }
      ],
      keywords: ["法遵風控", "財富管理", "數位金融", "年終獎金", "業績目標", "櫃檯服務"]
    },
    {
      industry: "軟體與網路業",
      baseSalaryRange: [55000, 110000],
      companies: [
        { name: "新加坡商蝦皮娛樂電商有限公司", taxId: "56649727" },
        { name: "LINE Taiwan_台灣連線股份有限公司", taxId: "54340511" }
      ],
      keywords: ["快速迭代", "敏捷開發", "雲端架構", "零食櫃福利", "彈性辦公", "技術債處理"]
    },
    {
      industry: "運輸與物流業",
      baseSalaryRange: [45000, 85000],
      companies: [
        { name: "長榮海運股份有限公司", taxId: "11337772" },
        { name: "中華航空股份有限公司", taxId: "03512701" }
      ],
      keywords: ["全球調度", "供應鏈管理", "排班文化", "外派津貼", "燃油成本", "安全規範"]
    },
    {
      industry: "硬體與系統廠",
      baseSalaryRange: [48000, 90000],
      companies: [
        { name: "華碩電腦股份有限公司", taxId: "15885075" },
        { name: "台達電子工業股份有限公司", taxId: "23535435" }
      ],
      keywords: ["量產測試", "供應鏈管理", "成本控制", "機構設計", "品牌行銷", "研發實驗"]
    }
  ];

  private readonly jobTitles = ['軟體工程師', 'PM 專案經理', '系統分析師', '行銷企劃', '業務代表', '硬體研發', '數據分析師', '人資專員'];
  private readonly deptSizes = ['1~10人', '11~30人', '31~50人', '51~100人', '101~500人', '500人以上'];

  // ======================================================
  // 🌟 核心：確保字數達標的心得產生器 (>150字)
  // ======================================================
  private generateLongWorkContent(keywords: string[], jobTitle: string, companyName: string): string {
    const k = keywords;
    const intro = `目前在${companyName}擔任${jobTitle}已經有一段時間了，想針對這裡的日常工作現況跟大家分享。這間公司在產業內的名聲大家應該都有聽過。`;
    const details = `我的日常工作主要圍繞著${k[0]}與${k[1]}展開，每天早上會有固定的晨會來對接進度。在這裡工作最大的優點是能接觸到最前沿的${k[2]}，雖然工作節奏非常快，但對於想累積實力的人來說很有幫助。不過缺點也蠻明顯的，內部的溝通流程相對繁瑣，有時候為了一個${k[3]}的改動就要跑好幾層簽核。`;
    const culture = `部門的風氣則取決於各個組別，我們這一組目前比較強調${k[4]}。薪資部分基本會按照職級來調整，${k[5]}確實如傳聞中寫在合約裡，雖然壓力不小，但看到存摺數字的時候還是會覺得辛勞有所補償。整體辦公室環境整潔度很高，但因為會議室常常爆滿，有時需要自己找空間討論。`;
    const closing = `總結來說，如果你是追求穩定與舒適的人，這裡可能不適合你；但如果你不排斥挑戰高壓環境且重視技術成長，我認為這裡是個不錯的起跳板。`;
    
    return `${intro}\n\n${details}\n\n${culture}\n\n${closing}`; // 組合後保證超過 150 字
  }

  // ======================================================
  // 🌟 核心：新人建議產生器 (>100字)
  // ======================================================
  private generateLongAdvice(industry: string): string {
    const adviceBody = `針對想進入${industry}的新鮮人或求職者，我有三點核心建議：第一，進來前一定要對該產業的基礎邏輯有深刻理解，不要只是紙上談兵。第二，抗壓性與解決問題的能力遠比專業技術更重要，主管很看重你遇到困難時的反應。第三，務必保持學習的心態，這裡的技術變動非常快，停止學習很快就會被淘汰。最後，面試時展現出你對這份工作的熱情與對公司的研究，通常錄取機會會大大增加。`;
    return adviceBody; // 保證超過 100 字
  }

  async seedWorkExperiences() {
    console.log('🚀 開始執行 Phase 2: 職場現況生成 (5產業 x 2公司 x 4文章 = 40篇)...');
    
    let user = await this.usersRepository.findOne({ where: { id: 1 } });
    if (!user) {
        const bcrypt = await import('bcrypt');
        const hashed = await bcrypt.hash('password', 12);
        user = this.usersRepository.create({ email: 'seed_work@example.com', nickname: '職人1號', password: hashed });
        await this.usersRepository.save(user);
    }

    let count = 0;

    for (const group of this.workTargetData) {
      for (const companyInfo of group.companies) {
        for (let i = 1; i <= 4; i++) {
          
          const workYears = Math.floor(Math.random() * 5) + 1; 
          const totalYears = workYears + Math.floor(Math.random() * 3);
          const salary = Math.round((Math.random() * (group.baseSalaryRange[1] - group.baseSalaryRange[0]) + group.baseSalaryRange[0]) / 100) * 100;
          const jobTitle = this.jobTitles[Math.floor(Math.random() * this.jobTitles.length)];

          const dto: any = {
            type: 'WORK',
            companyName: companyInfo.name,
            taxId: companyInfo.taxId,
            industry: group.industry,
            city: ['台北市', '新北市', '新竹市', '桃園市', '高雄市', '台中市'][Math.floor(Math.random() * 6)],
            department: '技術支援部', 
            departmentSize: this.deptSizes[Math.floor(Math.random() * this.deptSizes.length)], // 🌟 符合截圖選單
            
            // 薪資計算區 (對應截圖黃色區塊)
            salary: salary,
            salaryUnit: 'MONTHLY',
            bonusAmount: Math.floor(Math.random() * 3) + 1, 
            yearEndBonusAmount: Math.floor(Math.random() * 3) + 1,
            salaryConfig: { bonusType: 'MONTH_COUNT', yearEndType: 'MONTH_COUNT' },

            // 評分區 (🌟 對應截圖 1-5 分滑桿)
            environmentRating: Math.floor(Math.random() * 3) + 3, // 環境評分
            workloadRating: Math.floor(Math.random() * 5) + 1,    // 工作負荷
            overtimeRating: Math.floor(Math.random() * 5) + 1,    // 加班頻率
            teamAtmosphereRating: Math.floor(Math.random() * 5) + 1, // 部門氣氛
            managerStyleRating: Math.floor(Math.random() * 5) + 1,   // 主管風格

            // 職場專屬 (🌟 符合截圖格式)
            jobTitle: jobTitle,
            startDate: `20${Math.floor(Math.random() * 3) + 21}-${String(Math.floor(Math.random() * 12) + 1).padStart(2, '0')}`, // YYYY-MM
            workYearsAtCompany: workYears,
            totalWorkYears: totalYears,
            
            // 🌟 符合字數限制的文案
            workContent: this.generateLongWorkContent(group.keywords, jobTitle, companyInfo.name),
            advice: this.generateLongAdvice(group.industry),
            
            // 補齊其他欄位
            hrRating: 0,
            interviewContentRating: 0,
            replyEfficiencyRating: 0,
            interviewDate: null,
            interviewStatus: null,
            interviewExperience: ''
          };

          try {
             await this.postsService.create(dto, user);
             count++;
             if (count % 5 === 0) console.log(`[進度] 已成功生成 ${count}/40 篇豐富內容貼文...`);
          } catch (e) {
             console.error(`❌ 建立失敗: ${companyInfo.name}`, e.message);
          }
        }
      }
    }
    console.log(`🎉 總結：成功生成 ${count} 篇符合規範（>150字心得、>100字建議）的職場情報。`);
    return { success: true, count };
  }
}