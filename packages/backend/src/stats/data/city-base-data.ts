// src/stats/data/city-base-data.ts

export interface CityBaseData {
  name: string;
  govAvgSalary: number; // 官方平均年薪 (單位: 元)
  dominantIndustry: string; // 優勢產業
  companyCountBase: number; // 預設基底公司數 (熱度用)
}

export const TAIWAN_CITY_BASE_DATA: CityBaseData[] = [
  { name: '臺北市', govAvgSalary: 920000, dominantIndustry: '金融 / 軟體研發', companyCountBase: 5000 },
  { name: '新北市', govAvgSalary: 780000, dominantIndustry: '資訊通訊 / 製造', companyCountBase: 4500 },
  { name: '桃園市', govAvgSalary: 750000, dominantIndustry: '物流 / 航空 / 電子', companyCountBase: 3000 },
  { name: '新竹市', govAvgSalary: 1200000, dominantIndustry: '半導體 / IC設計', companyCountBase: 2000 },
  { name: '新竹縣', govAvgSalary: 1050000, dominantIndustry: '科技園區 / 生技', companyCountBase: 1500 },
  { name: '臺中市', govAvgSalary: 700000, dominantIndustry: '精密機械 / 服務業', companyCountBase: 3500 },
  { name: '臺南市', govAvgSalary: 720000, dominantIndustry: '南科 / 傳統產業', companyCountBase: 2500 },
  { name: '高雄市', govAvgSalary: 710000, dominantIndustry: '石化 / 鋼鐵 / 港埠', companyCountBase: 3000 },
  { name: '基隆市', govAvgSalary: 650000, dominantIndustry: '運輸 / 觀光', companyCountBase: 800 },
  { name: '宜蘭縣', govAvgSalary: 620000, dominantIndustry: '觀光 / 農業', companyCountBase: 600 },
  { name: '苗栗縣', govAvgSalary: 850000, dominantIndustry: '科技傳產 / 觀光', companyCountBase: 900 }, // 竹南園區效應
  { name: '彰化縣', govAvgSalary: 640000, dominantIndustry: '傳產製造 / 綠能', companyCountBase: 1200 },
  { name: '南投縣', govAvgSalary: 600000, dominantIndustry: '觀光 / 農業', companyCountBase: 500 },
  { name: '雲林縣', govAvgSalary: 610000, dominantIndustry: '石化 / 農業', companyCountBase: 700 },
  { name: '嘉義市', govAvgSalary: 630000, dominantIndustry: '醫療 / 服務業', companyCountBase: 600 },
  { name: '嘉義縣', govAvgSalary: 600000, dominantIndustry: '農業 / 工業區', companyCountBase: 500 },
  { name: '屏東縣', govAvgSalary: 580000, dominantIndustry: '農業 / 食品加工', companyCountBase: 800 },
  { name: '臺東縣', govAvgSalary: 550000, dominantIndustry: '觀光 / 農業', companyCountBase: 400 },
  { name: '花蓮縣', govAvgSalary: 560000, dominantIndustry: '觀光 / 石材', companyCountBase: 500 },
  { name: '澎湖縣', govAvgSalary: 540000, dominantIndustry: '漁業 / 觀光', companyCountBase: 300 },
  { name: '金門縣', govAvgSalary: 600000, dominantIndustry: '觀光 / 酒廠', companyCountBase: 200 },
  { name: '連江縣', govAvgSalary: 580000, dominantIndustry: '觀光', companyCountBase: 100 },
];