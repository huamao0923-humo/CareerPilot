import type { JobRole } from './job-role.entity';

/** 找不到相符職務時的選項；混合各種工作，不當成一個職務來統計 */
export const OTHER_ROLE_SLUG = 'other';

const IT = '資訊及通訊專業人員(含系統分析、程式設計、資料庫及網路專業人員)';
const MECHANICAL = '機械工程師(含造船、輪機、鑄造)';
const PRODUCTION = '品管、工管及生管工程師';
const MARKETING = '廣告及行銷專業人員(含企劃)';

/**
 * 職務分類。occupationName 必須與勞動部職類名稱完全相同；
 * 沒有意義相符的職類時填 null，不勉強對應到較大的類別。
 */
export const JOB_ROLES: Array<Omit<JobRole, 'id'>> = [
  // 軟體
  {
    slug: 'software-engineer',
    name: '軟體工程師',
    category: '軟體',
    aliases: ['程式設計師', '全端工程師', 'Software Engineer', 'SWE'],
    occupationName: IT,
  },
  {
    slug: 'frontend-engineer',
    name: '前端工程師',
    category: '軟體',
    aliases: ['網頁工程師', 'Frontend'],
    occupationName: IT,
  },
  {
    slug: 'backend-engineer',
    name: '後端工程師',
    category: '軟體',
    aliases: ['伺服器端工程師', 'Backend'],
    occupationName: IT,
  },
  {
    slug: 'mobile-engineer',
    name: '行動應用工程師',
    category: '軟體',
    aliases: ['iOS 工程師', 'Android 工程師', 'App 工程師'],
    occupationName: IT,
  },
  {
    slug: 'data-engineer',
    name: '資料工程師',
    category: '軟體',
    aliases: ['大數據工程師', 'Data Engineer'],
    occupationName: IT,
  },
  {
    slug: 'data-scientist',
    name: '資料科學家',
    category: '軟體',
    aliases: ['資料分析師', '機器學習工程師', 'AI 工程師', 'Data Scientist'],
    occupationName: null,
  },
  {
    slug: 'devops-engineer',
    name: 'DevOps 工程師',
    category: '軟體',
    aliases: ['SRE', '雲端工程師', '維運工程師'],
    occupationName: IT,
  },
  {
    slug: 'qa-engineer',
    name: '軟體測試工程師',
    category: '軟體',
    aliases: ['QA', 'SDET', '測試工程師'],
    occupationName: IT,
  },
  {
    slug: 'mis-engineer',
    name: 'MIS 工程師',
    category: '軟體',
    aliases: ['資訊人員', '網管', '系統管理員', '資訊技術支援'],
    occupationName: '資訊管理及維護技術員',
  },
  {
    slug: 'product-manager',
    name: '產品經理',
    category: '軟體',
    aliases: ['PM', 'Product Manager', '產品企劃'],
    occupationName: null,
  },
  {
    slug: 'project-manager',
    name: '專案經理',
    category: '軟體',
    aliases: ['專案管理師', 'PM', 'Project Manager'],
    occupationName: '專案管理師(含經營管理顧問)',
  },

  // 硬體與半導體
  {
    slug: 'process-engineer',
    name: '製程工程師',
    category: '硬體與半導體',
    aliases: ['製程整合工程師', 'PE', 'PIE'],
    occupationName: null,
  },
  {
    slug: 'equipment-engineer',
    name: '設備工程師',
    category: '硬體與半導體',
    aliases: ['EE', '設備維護工程師', 'Equipment Engineer'],
    occupationName: null,
  },
  {
    slug: 'ic-design-engineer',
    name: 'IC 設計工程師',
    category: '硬體與半導體',
    aliases: ['數位 IC 設計', '類比 IC 設計', 'ASIC'],
    occupationName: '電機、電子工程師',
  },
  {
    slug: 'hardware-engineer',
    name: '硬體研發工程師',
    category: '硬體與半導體',
    aliases: ['電子工程師', 'HW', 'RD', 'Layout 工程師'],
    occupationName: '電機、電子工程師',
  },
  {
    slug: 'firmware-engineer',
    name: '韌體工程師',
    category: '硬體與半導體',
    aliases: ['嵌入式工程師', 'FW', 'BIOS 工程師'],
    occupationName: IT,
  },
  {
    slug: 'electrical-engineer',
    name: '電機工程師',
    category: '硬體與半導體',
    aliases: ['電力工程師', '電控工程師', '自動控制工程師'],
    occupationName: '電機、電子工程師',
  },
  {
    slug: 'field-application-engineer',
    name: '應用工程師',
    category: '硬體與半導體',
    aliases: ['FAE', '客戶應用工程師'],
    occupationName: null,
  },

  // 製造
  {
    slug: 'mechanical-engineer',
    name: '機構工程師',
    category: '製造',
    aliases: ['機械工程師', 'ME'],
    occupationName: MECHANICAL,
  },
  {
    slug: 'quality-engineer',
    name: '品保工程師',
    category: '製造',
    aliases: ['品管工程師', 'QE', 'QC'],
    occupationName: PRODUCTION,
  },
  {
    slug: 'industrial-engineer',
    name: '工業工程師',
    category: '製造',
    aliases: ['IE', '工管工程師', '生管工程師'],
    occupationName: PRODUCTION,
  },
  {
    slug: 'production-operator',
    name: '作業員',
    category: '製造',
    aliases: ['技術員', '產線人員', '組裝員', 'OP'],
    occupationName: null,
  },
  {
    slug: 'maintenance-technician',
    name: '設備維修技術員',
    category: '製造',
    aliases: ['機台維修', '保養技師'],
    occupationName: '產業用機器維修人員',
  },
  {
    slug: 'ehs-specialist',
    name: '職業安全衛生管理師',
    category: '製造',
    aliases: ['職安', '工安', 'EHS', '勞安'],
    occupationName: '勞安及衛生管理人員(含工業安全管理師)',
  },
  {
    slug: 'purchasing-specialist',
    name: '採購',
    category: '製造',
    aliases: ['採購專員', '採購工程師', 'Buyer'],
    occupationName: '採購員',
  },

  // 醫療照護
  {
    slug: 'nurse',
    name: '護理師',
    category: '醫療照護',
    aliases: ['護士', '專科護理師', 'NP'],
    occupationName: '護理人員',
  },
  {
    slug: 'physician',
    name: '醫師',
    category: '醫療照護',
    aliases: ['住院醫師', '主治醫師'],
    occupationName: '醫師',
  },
  {
    slug: 'pharmacist',
    name: '藥師',
    category: '醫療照護',
    aliases: ['醫院藥師', '藥局藥師'],
    occupationName: '藥事人員(含藥師)',
  },
  {
    slug: 'medical-technologist',
    name: '醫事檢驗師',
    category: '醫療照護',
    aliases: ['醫檢師'],
    occupationName: '醫學及病理檢驗人員',
  },
  {
    slug: 'physical-therapist',
    name: '物理治療師',
    category: '醫療照護',
    aliases: ['PT', '復健師'],
    occupationName: '物理治療師',
  },
  {
    slug: 'dietitian',
    name: '營養師',
    category: '醫療照護',
    aliases: [],
    occupationName: '營養師',
  },
  {
    slug: 'caregiver',
    name: '照顧服務員',
    category: '醫療照護',
    aliases: ['照服員', '居服員', '看護'],
    occupationName: '健康照顧人員(含看護、月子照護)',
  },
  {
    slug: 'social-worker',
    name: '社工師',
    category: '醫療照護',
    aliases: ['社工', '社會工作師'],
    occupationName: '社工師、心理專業人員',
  },

  // 金融
  {
    slug: 'bank-teller',
    name: '銀行櫃員',
    category: '金融',
    aliases: ['櫃檯行員', '存匯人員'],
    occupationName: '銀行、郵局櫃台事務人員',
  },
  {
    slug: 'wealth-advisor',
    name: '理財專員',
    category: '金融',
    aliases: ['理專', '財富管理'],
    occupationName: '證券金融交易員及經紀人(含理財專員、承銷人員)',
  },
  {
    slug: 'insurance-agent',
    name: '保險業務員',
    category: '金融',
    aliases: ['保險經紀人', '壽險顧問'],
    occupationName: '保險代理人 (含保險業務員)',
  },
  {
    slug: 'financial-analyst',
    name: '財務分析師',
    category: '金融',
    aliases: ['投資分析師', '研究員', 'FP&A'],
    occupationName: '財務及投資規劃分析人員',
  },
  {
    slug: 'risk-specialist',
    name: '風險管理人員',
    category: '金融',
    aliases: ['風控'],
    occupationName: '風險控管人員',
  },
  {
    slug: 'auditor',
    name: '審計員',
    category: '金融',
    aliases: ['會計師', '查帳員', '事務所審計'],
    occupationName: '會(審)計師',
  },
  {
    slug: 'accountant',
    name: '會計',
    category: '金融',
    aliases: ['會計專員', '帳務人員', '成本會計'],
    occupationName: '會計人員',
  },

  // 業務與客服
  {
    slug: 'sales-representative',
    name: '業務',
    category: '業務與客服',
    aliases: ['業務代表', '業務專員', '國外業務', 'Sales'],
    occupationName: '工商業銷售代表(含業務員)',
  },
  {
    slug: 'real-estate-agent',
    name: '房仲',
    category: '業務與客服',
    aliases: ['不動產經紀人', '不動產營業員'],
    occupationName: '不動產經紀人(含房屋仲介)',
  },
  {
    slug: 'customer-service',
    name: '客服人員',
    category: '業務與客服',
    aliases: ['客服專員', '電話客服', '線上客服'],
    occupationName: '電話及網路客服人員',
  },

  // 行銷
  {
    slug: 'marketing-specialist',
    name: '行銷企劃',
    category: '行銷',
    aliases: ['行銷專員', '品牌企劃', '活動企劃'],
    occupationName: MARKETING,
  },
  {
    slug: 'digital-marketing',
    name: '數位行銷',
    category: '行銷',
    aliases: ['廣告投手', 'SEO', '社群行銷', '社群小編'],
    occupationName: MARKETING,
  },
  {
    slug: 'public-relations',
    name: '公關',
    category: '行銷',
    aliases: ['公關專員', 'PR'],
    occupationName: '公關專業人員',
  },
  {
    slug: 'editor',
    name: '編輯與文案',
    category: '行銷',
    aliases: ['文字編輯', '內容編輯', '文案'],
    occupationName: '編輯、作家及有關撰稿人員',
  },

  // 設計
  {
    slug: 'ui-ux-designer',
    name: 'UI/UX 設計師',
    category: '設計',
    aliases: ['介面設計師', '使用者體驗設計師', '產品設計師'],
    occupationName: null,
  },
  {
    slug: 'graphic-designer',
    name: '平面設計師',
    category: '設計',
    aliases: ['視覺設計師', '美編', '多媒體設計師'],
    occupationName: '平面及多媒體設計師',
  },
  {
    slug: 'industrial-designer',
    name: '工業設計師',
    category: '設計',
    aliases: ['產品外觀設計', 'ID'],
    occupationName: '產品及服裝設計師(含工業設計)',
  },
  {
    slug: 'interior-designer',
    name: '室內設計師',
    category: '設計',
    aliases: ['空間設計師'],
    occupationName: '室內設計師',
  },

  // 行政、人資與法務
  {
    slug: 'administrative-assistant',
    name: '行政助理',
    category: '行政、人資與法務',
    aliases: ['行政專員', '行政人員', '文書'],
    occupationName: '辦公室綜合事務人員(含資料登錄、一般事務秘書)',
  },
  {
    slug: 'executive-assistant',
    name: '秘書',
    category: '行政、人資與法務',
    aliases: ['特助', '特別助理', '執行秘書'],
    occupationName: '專業秘書',
  },
  {
    slug: 'general-affairs',
    name: '總務',
    category: '行政、人資與法務',
    aliases: ['庶務', '總務專員'],
    occupationName: '總務',
  },
  {
    slug: 'human-resources',
    name: '人資',
    category: '行政、人資與法務',
    aliases: ['HR', '人力資源管理師', '招募專員', 'HRBP'],
    occupationName: '人力資源管理師',
  },
  {
    slug: 'legal-specialist',
    name: '法務',
    category: '行政、人資與法務',
    aliases: ['法務專員', '法遵'],
    occupationName: '法務人員',
  },
  {
    slug: 'lawyer',
    name: '律師',
    category: '行政、人資與法務',
    aliases: ['受僱律師', '企業律師'],
    occupationName: '律師',
  },

  // 教育
  {
    slug: 'cram-school-teacher',
    name: '補習班老師',
    category: '教育',
    aliases: ['補教老師', '家教老師', '英文老師'],
    occupationName: '補教業教師',
  },
  {
    slug: 'preschool-teacher',
    name: '幼教老師',
    category: '教育',
    aliases: ['幼兒園老師', '教保員'],
    occupationName: '學前教育人員',
  },
  {
    slug: 'school-teacher',
    name: '中小學教師',
    category: '教育',
    aliases: ['國小老師', '國中老師', '高中老師', '代理教師'],
    occupationName: null,
  },

  // 餐飲、旅宿與零售
  {
    slug: 'chef',
    name: '廚師',
    category: '餐飲、旅宿與零售',
    aliases: ['主廚', '副廚', '二廚'],
    occupationName: '廚師(含廚房領班)',
  },
  {
    slug: 'food-service-staff',
    name: '餐飲服務人員',
    category: '餐飲、旅宿與零售',
    aliases: ['外場', '餐廳服務生', '內外場人員'],
    occupationName: '餐飲服務人員(含餐飲領班、餐食櫃台工作)',
  },
  {
    slug: 'barista',
    name: '飲料調製人員',
    category: '餐飲、旅宿與零售',
    aliases: ['咖啡師', '調酒師', '手搖飲店員'],
    occupationName: '飲料調配及調酒員',
  },
  {
    slug: 'retail-sales',
    name: '門市人員',
    category: '餐飲、旅宿與零售',
    aliases: ['店員', '專櫃人員', '儲備幹部', '店長'],
    occupationName: '商店銷售及展售人員(含門市店長)',
  },

  // 物流與營建
  {
    slug: 'warehouse-staff',
    name: '倉管人員',
    category: '物流與營建',
    aliases: ['倉儲人員', '理貨員', '庫存管理'],
    occupationName: '存貨事務人員',
  },
  {
    slug: 'truck-driver',
    name: '大貨車司機',
    category: '物流與營建',
    aliases: ['聯結車司機', '曳引車司機'],
    occupationName: '大客、貨車駕駛人員',
  },
  {
    slug: 'van-driver',
    name: '小貨車司機',
    category: '物流與營建',
    aliases: ['物流司機', '送貨司機', '宅配人員'],
    occupationName: '小客、貨車駕駛人員',
  },
  {
    slug: 'delivery-driver',
    name: '外送員',
    category: '物流與營建',
    aliases: ['機車外送', '快遞員'],
    occupationName: '機車送件駕駛人員',
  },
  {
    slug: 'shipping-specialist',
    name: '船務與報關',
    category: '物流與營建',
    aliases: ['船務人員', '報關員'],
    occupationName: '報關員(含報驗、船務人員)',
  },
  {
    slug: 'civil-engineer',
    name: '土木工程師',
    category: '物流與營建',
    aliases: ['結構工程師', '水利工程師'],
    occupationName: '土木及水利工程師',
  },
  {
    slug: 'site-engineer',
    name: '工地工程師',
    category: '物流與營建',
    aliases: ['監工', '現場工程師'],
    occupationName: '營建工程技術員(含建築、土木、景觀、測量、水利、消防)',
  },
  {
    slug: 'site-manager',
    name: '工地主任',
    category: '物流與營建',
    aliases: ['工務主任'],
    occupationName: null,
  },
  {
    slug: 'architect',
    name: '建築師',
    category: '物流與營建',
    aliases: ['建築設計師'],
    occupationName: '建築工程師(含建築師)',
  },
  {
    slug: 'plumber-electrician',
    name: '水電技師',
    category: '物流與營建',
    aliases: ['水電工', '水電師傅'],
    occupationName: null,
  },

  {
    slug: OTHER_ROLE_SLUG,
    name: '其他職務',
    category: '其他',
    aliases: [],
    occupationName: null,
  },
];
