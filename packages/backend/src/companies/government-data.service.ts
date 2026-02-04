// src/companies/government-data.service.ts
import { Injectable, Logger } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Company } from './entities/company.entity';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class GovernmentDataService {
  private readonly logger = new Logger(GovernmentDataService.name);
  
  // 🔄 改用「公司登記關鍵字查詢」專用 API Endpoint
  // 這個端點支援模糊搜尋，且資料格式比較穩定
  private readonly API_URL = 'https://data.gcis.nat.gov.tw/od/data/api/6BBA2268-1367-4B42-9CCA-BC17499EBE8C';

  constructor(
    private readonly httpService: HttpService,
    @InjectRepository(Company)
    private readonly companyRepository: Repository<Company>,
  ) {}

  /**
   * 根據關鍵字抓取政府資料並寫入資料庫
   * @param keyword 搜尋關鍵字 (例如: "製造")
   * @param targetIndustry (選填) 指定要寫入的產業分類名稱 (例如: "機械設備製造業...")
   */
  async importCompaniesByKeyword(keyword: string, targetIndustry?: string) {
    // Log 顯示目前的模式 (是否指定了分類)
    this.logger.log(`🚀 開始從政府 API 抓取關鍵字: "${keyword}"，目標分類: "${targetIndustry || '使用關鍵字預設'}"`);

    try {
      // 1. 設定查詢參數
      // Company_Status eq 01 代表「核准設立」(只抓活著的公司)
      // 使用 %keyword% 來做模糊搜尋 (包含字串)
      // $skip=0&$top=50 是 API 限制 (若想抓更多可將 50 改為 100 或更多)
      const filter = `Company_Name like ${encodeURIComponent(keyword)} and Company_Status eq 01`;
      const url = `${this.API_URL}?$format=json&$filter=${filter}&$skip=0&$top=50`;
      
      this.logger.log(`📡 請求網址: ${url}`);

      const response = await firstValueFrom(this.httpService.get(url));
      const data = response.data;

      // 檢查回傳資料是否為陣列
      if (!Array.isArray(data)) {
        this.logger.warn(`⚠️ 關鍵字 "${keyword}" 找不到任何資料 (API 可能回傳空值或錯誤)。`);
        return { message: 'No data found', count: 0, details: data };
      }

      this.logger.log(`📡 成功抓取到 ${data.length} 筆資料，準備寫入資料庫...`);

      let successCount = 0;

      for (const item of data) {
        // 🔄 修正欄位名稱對應
        const taxId = item.Business_Accounting_NO || item.Ban_No; 
        const name = item.Company_Name;
        const capital = item.Capital_Stock_Amount;
        const address = item.Company_Location;

        if (!taxId || !name) {
             this.logger.warn(`⚠️ 跳過資料不完整的公司: ${JSON.stringify(item)}`);
             continue;
        }

        // 🔥 關鍵修改：決定要存入什麼產業名稱
        // 如果有傳入 targetIndustry (例如 "機械設備製造業...") 就用它
        // 如果沒有，就回退使用原本的 keyword (例如 "製造")
        const industryToSave = targetIndustry ? targetIndustry : keyword;

        // 3. 寫入資料庫 (Upsert)
        await this.companyRepository.upsert(
          {
            name: name,
            taxId: taxId,
            capital: capital, // 或是簡寫為 capital,
            address: address,       
            industry: industryToSave, // 👈 使用判斷後的分類
            updatedAt: new Date(),  
          },
          ['taxId'], // 若統編重複則更新資料
        );
        successCount++;
      }

      this.logger.log(`✅ 匯入完成！成功寫入/更新 ${successCount} 筆公司資料 (分類: ${targetIndustry || keyword})。`);
      
      return { 
        message: 'Import success', 
        processed: data.length, 
        saved: successCount,
        category: targetIndustry || keyword 
      };

    } catch (error) {
      this.logger.error(`❌ 抓取政府資料失敗: ${error.message}`, error.stack);
      return { message: 'Error', error: error.message };
    }
  }
}