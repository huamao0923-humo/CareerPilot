// src/stats/stats.service.ts
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Post } from '../posts/entities/post.entity';
import { TAIWAN_CITY_BASE_DATA } from './data/city-base-data';

@Injectable()
export class StatsService {
  constructor(
    @InjectRepository(Post)
    private postsRepository: Repository<Post>,
  ) {}

  async getMapData() {
    // 1. 撈取資料庫真實數據
    const dbStats = await this.postsRepository
      .createQueryBuilder('post')
      .select('post.city', 'city')
      .addSelect('COUNT(post.id)', 'postCount')
      .addSelect('AVG(post.calculatedAnnualSalary)', 'avgSalary')
      .where("post.city IS NOT NULL")
      .groupBy('post.city')
      .getRawMany();

    // 轉換成 Map 方便查找
    const dbMap = new Map();
    dbStats.forEach((item) => {
      // 處理城市名稱差異 (例如 DB 存 "台北市" 但地圖檔是 "臺北市")
      // 這裡做一個簡單的正規化：把 '臺' 轉 '台' 統一比對，或者直接用 includes
      dbMap.set(item.city, {
        count: Number(item.postCount),
        salary: Number(item.avgSalary),
      });
    });

    // 2. 混合數據邏輯 (Hybrid Merge)
    const result = TAIWAN_CITY_BASE_DATA.map((base) => {
      // 嘗試找尋對應的 DB 數據 (模糊比對，如 '台' vs '臺')
      const dbKey = Array.from(dbMap.keys()).find(k => 
        k.replace('台', '臺') === base.name.replace('台', '臺')
      );
      const realData = dbMap.get(dbKey);

      // 門檻值：如果該城市真實貼文少於 5 篇，我們認為數據還不可信，使用官方數據
      const THRESHOLD = 5;
      const usePlatformData = realData && realData.count >= THRESHOLD;

      let finalSalary = base.govAvgSalary;
      let finalCount = base.companyCountBase; // 這裡用基底數代表熱度
      let sourceType = 'GOV';

      if (usePlatformData) {
        finalSalary = realData.salary;
        finalCount = realData.count + 50; // 平台熱度加權
        sourceType = 'PLATFORM';
      }

      return {
        name: base.name,
        avgSalary: Math.round(finalSalary / 1000), // 轉成 k 單位
        avgSalaryRaw: Math.round(finalSalary),
        companyCount: finalCount, // 這裡可以顯示「熱度指數」或真實篇數，看前端需求
        realPostCount: realData ? realData.count : 0, // 真實貼文數 (顯示用)
        dominantIndustry: base.dominantIndustry,
        sourceType, // 'GOV' | 'PLATFORM'
      };
    });

    return result;
  }
}