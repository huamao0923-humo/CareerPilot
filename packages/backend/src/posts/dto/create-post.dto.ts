// Path: src/posts/dto/create-post.dto.ts
import { IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString, Min, Max, IsInt, ValidateIf } from 'class-validator';
import { Type } from 'class-transformer'; 
import { PostType, InterviewStatus } from '../post.enum'; 
import { SalaryUnit } from '../salary.enum'; 

export class CreatePostDto {
    // --- 🔒 系統自動填寫欄位 ---
    @IsOptional() 
    userId: number; 

    // --- 🔥 必填欄位 (Basic Info) ---
    @IsEnum(PostType, { message: '文章類型錯誤 (必須是 INTERVIEW 或 WORK)' })
    type: PostType; 

    // --- 🏭 公司識別與屬性欄位 ---
    @IsOptional()
    @IsInt({ message: '公司 ID 必須是整數' })
    companyId?: number; 
    
    @ValidateIf(o => !o.companyId)
    @IsNotEmpty({ message: '公司統編不能為空' })
    @IsString({ message: '統編必須是字串' })
    taxId?: string; 

    @IsNotEmpty({ message: '公司名稱不能為空' })
    @IsString({ message: '公司名稱必須是字串' })
    companyName: string; 

    /**
     * 🔥 新增：產業類別
     * 當前端判定為「新公司」並讓使用者選擇產業時，此欄位會傳入。
     */
    @IsOptional()
    @IsString({ message: '產業名稱必須是字串' })
    industry?: string;

    // --- ✨ 地點與部門欄位 ---
    @IsNotEmpty({ message: '工作地點不能為空' })
    @IsString({ message: '工作地點必須是字串' })
    city: string; 

    @IsNotEmpty({ message: '部門名稱不能為空' })
    @IsString({ message: '部門名稱必須是字串' })
    department: string; 

    // --- 薪資與評分欄位 ---
    @IsNumber({}, { message: '薪資必須是數字' })
    @Min(0, { message: '薪資不能小於 0' })
    salary: number;

    @IsEnum(SalaryUnit, { message: '薪資單位錯誤' })
    salaryUnit: SalaryUnit; 
    
    // ==========================================
    // 1. ✨ 獎金與年終
    // ==========================================
    
    // A. 獎金金額
    @IsOptional()
    @Type(() => Number)
    @IsNumber({}, { message: '獎金金額必須是數字' })
    @Min(0, { message: '獎金金額不能小於 0' })
    @ValidateIf(o => o.bonusUnit === SalaryUnit.MONTH_COUNT)
    @Max(99, { message: '月數不能超過 99' })
    @ValidateIf(o => o.bonusUnit === SalaryUnit.TWD_AMOUNT)
    @Max(9999999, { message: '金額不能超過 9,999,999' })
    bonusAmount?: number;

    // B. 獎金單位
    @IsOptional()
    @IsEnum(SalaryUnit, { message: '獎金單位錯誤' })
    bonusUnit?: SalaryUnit; 

    // C. 年終金額
    @IsOptional()
    @Type(() => Number)
    @IsNumber({}, { message: '年終金額必須是數字' })
    @Min(0, { message: '年終金額不能小於 0' })
    @ValidateIf(o => o.yearEndBonusUnit === SalaryUnit.MONTH_COUNT)
    @Max(99, { message: '月數不能超過 99' })
    @ValidateIf(o => o.yearEndBonusUnit === SalaryUnit.TWD_AMOUNT)
    @Max(9999999, { message: '金額不能超過 9,999,999' })
    yearEndBonusAmount?: number;

    // D. 年終單位
    @IsOptional()
    @IsEnum(SalaryUnit, { message: '年終單位錯誤' })
    yearEndBonusUnit?: SalaryUnit;

    // 🔥🔥 [關鍵修正] 新增此欄位，解決 "property salaryConfig should not exist" 錯誤
    @IsOptional()
    salaryConfig?: {
        annualIncludesAll?: boolean;
        bonusType?: string;
        yearEndType?: string;
    };

    // ==========================================
    // 2. ✨ 評分系統 (新增未來發展性)
    // ==========================================

    @IsInt()
    @Min(1)
    @Max(5, { message: '評分最高為 5 分' })
    environmentRating: number; 

    // 🔥 [新增] 未來發展性評分
    @IsOptional()
    @IsInt()
    @Min(1)
    @Max(5, { message: '評分最高為 5 分' })
    futureDevelopmentRating?: number;

    // --- 面試分享評分 ---
    @IsOptional()
    @IsInt()
    @Min(1)
    @Max(5)
    hrRating?: number; 

    @IsOptional()
    @IsInt()
    @Min(1)
    @Max(5)
    interviewContentRating?: number; 

    @IsOptional()
    @IsInt()
    @Min(1)
    @Max(5)
    replyEfficiencyRating?: number; 

    // --- 職場分享評分 ---
    @IsOptional()
    @IsInt()
    @Min(1)
    @Max(5)
    workloadRating?: number; 

    @IsOptional()
    @IsInt()
    @Min(1)
    @Max(5)
    overtimeRating?: number; 

    @IsOptional()
    @IsInt()
    @Min(1)
    @Max(5)
    teamAtmosphereRating?: number; 

    @IsOptional()
    @IsInt()
    @Min(1)
    @Max(5)
    managerStyleRating?: number; 

    // --- 經驗與描述欄位 ---

    @IsOptional()
    @IsEnum(InterviewStatus)
    interviewStatus?: InterviewStatus; 

    @IsOptional()
    @IsString()
    jobDescription?: string;

    @IsOptional()
    @IsString()
    interviewExperience?: string;

    @IsOptional()
    @Type(() => Number)
    @IsNumber()
    workYearsAtCompany?: number;

    @IsOptional()
    @Type(() => Number)
    @IsNumber()
    totalWorkYears?: number;

    @IsOptional()
    @IsString()
    currentJobTitle?: string;

    @IsOptional()
    @IsString()
    workContent?: string;

    @IsOptional()
    @IsString()
    advice?: string;

    // 🔥 為了前端 CreatePostPage 相容性，新增以下欄位驗證
    @IsOptional()
    @IsString()
    jobTitle?: string;

    @IsOptional()
    @IsString()
    interviewDate?: string;

    @IsOptional()
    @IsString()
    startDate?: string;

    @IsOptional()
    @IsString()
    departmentSize?: string;
}