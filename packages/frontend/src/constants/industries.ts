// Path: src/constants/industries.ts
// 全站共用的產業分類，與後端資料庫的 company.industry 欄位對齊。
// 規則：
//   - value：寫入 DB 的關鍵字（後端 LIKE %value% 搜尋用）
//   - label：使用者看到的完整顯示名（含括號說明）
//   - shortLabel：卡片/篩選 chip 的短名
//   - group：用於分群篩選

export interface Industry {
  value: string;
  label: string;
  shortLabel: string;
  group: 'tech' | 'finance' | 'service' | 'manufacturing' | 'lifestyle' | 'other';
}

export const INDUSTRIES: Industry[] = [
  // 科技
  { value: '半導體業', label: '半導體業（含設計、代工、封測）', shortLabel: '半導體', group: 'tech' },
  { value: '電腦及週邊設備業', label: '電腦及週邊設備業（含伺服器、筆電）', shortLabel: '電腦設備', group: 'tech' },
  { value: '電子零組件業', label: '電子零組件業（含 PCB、被動元件）', shortLabel: '電子零組件', group: 'tech' },
  { value: '光電業', label: '光電業（面板、LED、太陽能）', shortLabel: '光電', group: 'tech' },
  { value: '資訊服務業', label: '資訊服務業（軟體、系統整合、資安）', shortLabel: '軟體資訊', group: 'tech' },
  { value: '通信網路業', label: '通信網路業', shortLabel: '通信網路', group: 'tech' },
  { value: '數位雲端', label: '數位雲端（電商、雲端服務）', shortLabel: '雲端', group: 'tech' },

  // 金融 / 服務
  { value: '金融保險', label: '金融保險業（銀行、證券、保險）', shortLabel: '金融', group: 'finance' },
  { value: '貿易百貨', label: '貿易百貨（量販、超商、百貨）', shortLabel: '批發零售', group: 'service' },
  { value: '航運業', label: '航運業（海運、航空、物流）', shortLabel: '運輸物流', group: 'service' },
  { value: '觀光餐旅', label: '觀光餐旅（連鎖餐飲、飯店）', shortLabel: '餐飲服務', group: 'service' },

  // 製造
  { value: '生技醫療', label: '生技醫療（製藥、醫材）', shortLabel: '生技醫藥', group: 'manufacturing' },
  { value: '建材營造', label: '建材營造（土木、建築）', shortLabel: '營造建築', group: 'manufacturing' },
  { value: '化學工業', label: '化學工業（石化、塑膠原料）', shortLabel: '化學', group: 'manufacturing' },
  { value: '電機機械', label: '電機機械（工具機、自動化）', shortLabel: '電機機械', group: 'manufacturing' },
  { value: '電器電纜', label: '電器電纜（重電、電纜）', shortLabel: '電器電纜', group: 'manufacturing' },
  { value: '鋼鐵工業', label: '鋼鐵工業', shortLabel: '鋼鐵', group: 'manufacturing' },
  { value: '食品工業', label: '食品工業', shortLabel: '食品', group: 'manufacturing' },
  { value: '汽車工業', label: '汽車工業', shortLabel: '汽車', group: 'manufacturing' },

  // 生活 / 其他
  { value: '文化創意業', label: '文化創意業（文創、遊戲、展演）', shortLabel: '文化創意', group: 'lifestyle' },
  { value: '農業科技', label: '農業科技業（農藥、肥料、育種）', shortLabel: '農業', group: 'lifestyle' },
  { value: '其他', label: '其他產業', shortLabel: '其他', group: 'other' },
];

// 給下拉選單只想要簡單字串陣列的場景使用（向後相容舊 import）
export const INDUSTRY_VALUES: string[] = INDUSTRIES.map((i) => i.value);

export const INDUSTRY_BY_VALUE: Record<string, Industry> = Object.fromEntries(
  INDUSTRIES.map((i) => [i.value, i]),
);

// 快速分類首頁/列表頁主要 chip
export const FEATURED_INDUSTRIES: { value: string; icon: string; bg: string }[] = [
  { value: '半導體業', icon: '💻', bg: 'bg-blue-50 text-blue-600 border-blue-100 hover:border-blue-400' },
  { value: '金融保險', icon: '💰', bg: 'bg-green-50 text-green-600 border-green-100 hover:border-green-400' },
  { value: '資訊服務業', icon: '🌐', bg: 'bg-indigo-50 text-indigo-600 border-indigo-100 hover:border-indigo-400' },
  { value: '貿易百貨', icon: '🛍️', bg: 'bg-orange-50 text-orange-600 border-orange-100 hover:border-orange-400' },
  { value: '生技醫療', icon: '💊', bg: 'bg-red-50 text-red-600 border-red-100 hover:border-red-400' },
  { value: '建材營造', icon: '🏗️', bg: 'bg-amber-50 text-amber-600 border-amber-100 hover:border-amber-400' },
  { value: '航運業', icon: '🛳️', bg: 'bg-cyan-50 text-cyan-600 border-cyan-100 hover:border-cyan-400' },
  { value: '觀光餐旅', icon: '🍔', bg: 'bg-rose-50 text-rose-600 border-rose-100 hover:border-rose-400' },
];
