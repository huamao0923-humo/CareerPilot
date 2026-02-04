// Path: src/scripts/create-bots.ts
import { DataSource, Like } from 'typeorm';
import { User } from '../users/entities/user.entity'; 
import { Post } from '../posts/entities/post.entity'; 
import { UserUnlock } from '../user-unlock/entities/user-unlock.entity'; 
import { Company } from '../companies/entities/company.entity'; 
import 'dotenv/config';

const AppDataSource = new DataSource({
  type: 'postgres',
  url: process.env.DATABASE_URL,
  entities: [User, Post, UserUnlock, Company],
  ssl: true, 
  extra: { ssl: { rejectUnauthorized: false } },
});

const ADJECTIVES = [
  '熱血的', '迷途的', '爆肝的', '躺平的', '薪水小偷', '夢想家', '剛畢業的', '想離職的', 
  '被資遣的', '剛升遷的', '懷疑人生的', '準時下班的', '天天加班的', '眼神死的', '快樂的', 
  '焦慮的', '佛系的', '高敏感的', '社恐的', '外向的', '單身的', '想婚的', '背房貸的',
  '內科', '竹科', '南科', '中科', '信義區', '大安區', '南港', '汐止', '土城', '北漂', 
  '南漂', '遠端工作的', '外派的', '在咖啡廳的', '騎機車的', '搭捷運的', '開特斯拉的',
  '資深', '菜鳥', '骨灰級', '傳說中的', '隱藏版', '路過的', '吃瓜的', '專業的', '不務正業的',
  '斜槓的', '被電在牆上的', '剛領年終的', '沒有年終的', '等分紅的'
];

const NOUNS = [
  '工程師', '打工仔', '肝帝', '小貓', '大叔', 'OL', '新鮮人', '邊緣人', '老屁股', 
  '小主管', '慣老闆', '社畜', '奴才', '金城武', '女神', '水水', '學長', '學妹',
  'PM大大', '架構師', '設計師', '小編', '業務', '人資', '會計', '法務', '助理', '特助',
  '碼農', '鍵盤俠', '技術宅', '分析師', '操盤手', '小畫家', '寫手', '剪輯師', '練習生'
];

const TITLES = [
  '軟體工程師', '前端工程師', '後端工程師', '全端工程師', 'DevOps工程師', 'iOS工程師', 'Android工程師',
  '資料科學家', '演算法工程師', '韌體工程師', '硬體研發工程師', '機構工程師', '製程工程師', '設備工程師',
  '專案經理 (PM)', '產品經理 (PdM)', 'UI/UX設計師', '平面設計師', '數位行銷專員', '社群小編', 
  '內容行銷', 'SEO專員', '廣告投放手', '品牌經理',
  '業務代表', '國外業務', '客戶成功經理 (CSM)', '人力資源專員 (HR)', '招募顧問', '行政專員',
  '總經理特助', '會計師', '財務分析師', '法務人員', '稽核人員', '採購專員'
];

async function createBots() {
  try {
    console.log('🌱 正在連線至資料庫...');
    await AppDataSource.initialize();
    const userRepo = AppDataSource.getRepository(User);
    
    // 步驟 1: 清除舊的 Bot 帳號
    console.log('🧹 正在清除舊的虛擬帳號 (email like bot_%)...');
    const deleteResult = await userRepo.delete({ email: Like('bot_%') });
    console.log(`✨ 已刪除 ${deleteResult.affected} 筆舊資料`);

    console.log('🤖 正在批量建立新的虛擬帳號 (從編號 10 開始)...');

    for (let i = 10; i < 110; i++) { // 🔥 修改：從 10 開始，共建立 100 個
      const noun = NOUNS[Math.floor(Math.random() * NOUNS.length)];
      
      // 🔥 修改：50% 機率加上形容詞，完全去除數字
      const useAdj = Math.random() > 0.5;
      let nick = '';
      
      if (useAdj) {
        const adj = ADJECTIVES[Math.floor(Math.random() * ADJECTIVES.length)];
        nick = `${adj}${noun}`;
      } else {
        nick = `${noun}`;
      }

      const title = TITLES[Math.floor(Math.random() * TITLES.length)];
      
      const bot = userRepo.create({
        email: `bot_${i}@taiwan-career-guide.com`,
        nickname: nick,
        jobTitle: title,
        t_coins: 100,
        googleId: `bot_google_${i}`,
        password: '', 
      });

      await userRepo.save(bot);
      
      if (i % 20 === 0) console.log(`已處理到編號 ${i}... (範例: ${nick})`);
    }

    console.log('✅ 100 個高品質 Bot 帳號建立完畢！');
  } catch (error) {
    console.error('❌ 建立失敗:', error);
  } finally {
    if (AppDataSource.isInitialized) {
        await AppDataSource.destroy();
    }
  }
}


createBots();