// Path: src/constants/strings.ts
// 全站使用者文案集中地，按頁/功能分 namespace。
// 目的：未來要做多語版本（i18next）時，可直接把這個檔轉成 locale JSON。

export const T = {
  brand: {
    name: '台灣職人攻略網',
    logoBadge: '職',
    tagline: 'TAIWAN CAREER GUIDE',
  },
  nav: {
    latestNews: '最新情報',
    companies: '公司檢索',
    salaryRank: '數據透視',
    strategy: '求職策略',
    share: '分享情報',
    login: '登入',
    register: '註冊',
    logout: '登出',
    profile: '個人檔',
    openMenu: '開啟選單',
    closeMenu: '關閉選單',
  },
  errors: {
    networkFailed: '網路連線失敗，請檢查網路後重試',
    unexpected: '發生未預期的錯誤，請稍後再試',
    notFound: '找不到資料',
    forbidden: '權限不足',
    unauthorized: '請先登入',
  },
  auth: {
    login: {
      title: '歡迎回來',
      subtitle: '登入以查看全台最真實的職場情報',
      submit: '立即登入',
      submitting: '登入中...',
      forgotPassword: '忘記密碼？',
      noAccount: '還沒有帳號嗎？',
      registerCta: '免費註冊',
      defaultError: '登入失敗，請檢查帳號密碼',
    },
    register: {
      title: '建立新帳號',
      submit: '註冊',
      submitting: '註冊中...',
      hasAccount: '已經有帳號了？',
      loginCta: '前往登入',
      successToast: '註冊成功！請使用剛註冊的帳號登入。',
      defaultError: '註冊失敗，請檢查網路連線或稍後再試',
    },
  },
  profile: {
    updateSuccess: '個人資料更新成功！',
    updateFailed: '更新失敗，請稍後再試',
  },
  createPost: {
    pageTitle: '✏️ 分享你的職涯情報',
    interview: { tab: '分享面試心得', desc: '造福求職者，分享面試流程與考題' },
    work: { tab: '揭露職場現況', desc: '工時、薪資、真實工作氛圍' },
    minInterview: 200,
    minWork: 200,
    minAdvice: 150,
    industryRequired: '請填寫公司名稱與產業分類。',
    submitFailed: '發布失敗，請稍後再試。',
    publishedSuccess: '發布成功',
    coinsAwarded: (newCompany: boolean) => (newCompany ? '獲得 20 + 30 (開拓) T幣！' : '獲得 20 T幣！'),
  },
  postDetail: {
    notFound: '找不到該文章或發生錯誤',
    interviewLabel: '面試心得',
    workLabel: '職場現況',
  },
  unlock: {
    confirmTitle: '解鎖確認',
    confirmMessage: '這篇文章目前是鎖定狀態。\n是否確定要花費 10 T幣進行解鎖？',
    confirmCta: '確定解鎖',
    cancel: '取消',
    success: '解鎖成功！',
    failed: '解鎖失敗，可能是餘額不足',
  },
  home: {
    hero: {
      tagline: 'TAIWAN CAREER GUIDE',
      headline: '你的職涯，由真實數據導航',
      subtitle:
        '告別資訊不對稱。這裡有最真實的薪資結構、面試考題與職場評價。\n加入我們，一起點亮台灣職場的每一個角落。',
    },
    persona: {
      newcomer: {
        title: '我是求職新手',
        desc: '剛踏入職場或準備面試？這裡有前輩留下的考古題與流程分享，讓你不再手足無措。',
        cta: '查看最新情報',
      },
      switcher: {
        title: '我想轉職加薪',
        desc: '不確定薪資行情？透過大數據透視產業水平，找到真正願意給高薪的伯樂。',
        cta: '探索薪資數據',
      },
      veteran: {
        title: '我是資深職人',
        desc: '職場打滾多年，看盡百態？你的經驗價值連城。匿名分享，幫助後輩避雷。',
        cta: '發布職場情報',
      },
    },
    collections: {
      title: '精選職場主題',
      subtitle: '不知道從何看起？試試這些熱門分類',
    },
    hotTags: '大家都在搜',
    bottomCta: {
      title: '你的經驗，能改變某個人的職涯',
      desc: '現在就加入全台最大的職人社群，累積貢獻值，解鎖更多進階數據。',
      shareBtn: '立即分享心得',
      registerBtn: '免費註冊會員',
    },
  },
  companyList: {
    heroTagline: 'DISCOVER & CONNECT',
    heroTitle: '探索全台幸福企業',
    heroDesc: '海量職缺與真實評價，助你找到心目中的理想職場。\n輸入公司名稱，立即查看詳細情報。',
    filterTitle: '精確篩選產業',
    filterDesc: '快速鎖定您感興趣的職涯領域，查看頂尖企業',
    quickCategory: '📂 快速分類',
    hotRanking: '熱門公司排行',
    salaryRanking: '高薪資企業排行',
    emptyState: '😅 此分類暫無公司資料',
    clearFilter: '清除篩選條件',
    ctaTitle: '找不到公司？歡迎來留下您寶貴評論 !!',
    ctaDesc: '您的每一份情報都是求職者的明燈。立即建立公司第一筆資料，解鎖社群貢獻獎勵。',
    ctaButton: '🚀 立即發布情報',
  },
} as const;
