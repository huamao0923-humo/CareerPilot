// Path: src/database/seeds/seed-companies-gov.ts
import { DataSource, Entity, PrimaryGeneratedColumn, Column, Index } from 'typeorm';
import * as fs from 'fs';
import * as path from 'path';
import * as dotenv from 'dotenv';

// 載入環境變數
dotenv.config();

// 🛠️ 定義一個「影子實體」，只用於本次播種
// 這樣可以完全切斷與 Post, Interview 等其他複雜 Entity 的關聯，避免 Metadata 報錯
@Entity('companies')
class CompanySeed {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    name: string;

    @Column({ unique: true, nullable: true })
    taxId: string;

    @Column({ nullable: true })
    industry: string;

    @Column({ 
        type: 'bigint', 
        nullable: true, 
        transformer: {
            to: (value: any) => {
                if (value === null || value === undefined) return null;
                const num = Number(value);
                return isNaN(num) ? '0' : num.toString();
            },
            from: (value: string) => (value ? parseInt(value, 10) : 0)
        }
    })
    capital: number;

    @Column({ nullable: true })
    address: string;

    @Column({ nullable: true })
    websiteUrl: string;

    @Column({ nullable: true })
    logoUrl: string;

    @Column({ default: 0 })
    reviewCount: number;
}

// 📋 產業代碼對照表
const INDUSTRY_MAP: Record<string, string> = {
    '01': '水泥工業', '02': '食品工業', '03': '塑膠工業', '04': '紡織纖維',
    '05': '電機機械', '06': '電器電纜', '07': '化學工業', '08': '玻璃陶瓷',
    '09': '造紙工業', '10': '鋼鐵工業', '11': '橡膠工業', '12': '汽車工業',
    '13': '電子工業', '14': '建材營造', '15': '航運業', '16': '觀光餐旅',
    '17': '金融保險', '18': '貿易百貨', '19': '綜合', '20': '其他',
    '21': '化學工業', '22': '生技醫療', '23': '油電燃氣', '24': '半導體業',
    '25': '電腦及週邊設備業', '26': '光電業', '27': '通信網路業', '28': '電子零組件業',
    '29': '電子通路業', '30': '資訊服務業', '31': '其他電子業', '32': '文化創意業',
    '33': '農業科技', '34': '電子商務', '35': '綠能環保', '36': '數位雲端',
    '37': '運動休閒', '38': '居家生活', '80': '管理股票', '91': '存託憑證',
};

function parseCSVLine(text: string): string[] {
    const result: string[] = [];
    let current = '';
    let inQuote = false;
    for (let i = 0; i < text.length; i++) {
        const char = text[i];
        if (char === '"') { inQuote = !inQuote; } 
        else if (char === ',' && !inQuote) { result.push(current); current = ''; } 
        else { current += char; }
    }
    result.push(current);
    return result.map(s => s.trim().replace(/^"|"$/g, '').trim());
}

async function bootstrap() {
    console.log('🔗 正在建立獨立資料庫連線 (影子模式)...');
    
    // 使用我們剛剛定義的「乾淨」Entity
    const myDataSource = new DataSource({
        type: 'postgres',
        url: process.env.DATABASE_URL,
        entities: [CompanySeed], // 👈 只載入這個，沒有任何關聯地獄
        synchronize: false,      // 👈 絕對不改結構
        ssl: true,
    });

    try {
        await myDataSource.initialize();
        const companyRepo = myDataSource.getRepository(CompanySeed);
        console.log('✅ 資料庫連線成功！');

        const uniqueCompanies = new Map<string, any>();
        const fileNames = ['t187ap03_L.csv', 't187ap03_O.csv'];
        
        for (const fileName of fileNames) {
            const csvPath = path.join(process.cwd(), 'src/database/seeds/data', fileName);
            if (!fs.existsSync(csvPath)) {
                console.warn(`⚠️ 找不到檔案: ${csvPath}`);
                continue;
            }

            const content = fs.readFileSync(csvPath, 'utf-8');
            const lines = content.split('\n');
            console.log(`📂 處理中: ${fileName} (${lines.length} 行)`);

            for (let i = 1; i < lines.length; i++) {
                const line = lines[i].trim();
                if (!line) continue;

                const cols = parseCSVLine(line);
                if (cols.length < 20) continue;

                const taxId = cols[7];
                const name = cols[2];
                const industryCode = cols[5];
                const address = cols[6];
                const capitalStr = cols[17];

                if (!taxId || taxId.length !== 8) continue;

                let industry = INDUSTRY_MAP[industryCode] || INDUSTRY_MAP[industryCode.padStart(2, '0')] || '其他產業';

                let capital = parseInt(capitalStr.replace(/,/g, '') || '0', 10);
                if (isNaN(capital)) capital = 0;

                uniqueCompanies.set(taxId, {
                    taxId,
                    name,
                    address,
                    capital,
                    industry,
                    reviewCount: 0,
                    logoUrl: null,
                    websiteUrl: null
                });
            }
        }

        const allCompanies = Array.from(uniqueCompanies.values());
        console.log(`📊 解析完成：${allCompanies.length} 間公司`);

        if (allCompanies.length > 0) {
            console.log(`💡 第一筆測試: ${allCompanies[0].name} (${allCompanies[0].industry})`);
        }

        const batchSize = 100;
        for (let i = 0; i < allCompanies.length; i += batchSize) {
            const batch = allCompanies.slice(i, i + batchSize);
            await companyRepo.upsert(batch, ['taxId']);
            process.stdout.write('█');
        }

        console.log(`\n🎉 匯入完成！`);

    } catch (err) {
        console.error('❌ 錯誤:', err);
    } finally {
        // 安全關閉連線
        if (myDataSource.isInitialized) {
            await myDataSource.destroy();
        }
    }
}

bootstrap();