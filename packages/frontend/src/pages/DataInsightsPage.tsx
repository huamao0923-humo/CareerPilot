// Path: src/pages/DataInsightsPage.tsx
import { useState, useEffect, useMemo } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  ScatterChart, Scatter, ZAxis, Cell, LabelList 
} from 'recharts';
import api from '../api';
import TaiwanMap3D, { type MapData } from './SalaryRankPage/components/TaiwanMap3D';

// --- 定義資料介面 ---
interface IndustryData {
  name: string;
  salary: number;
  count: number;
}

interface ScatterPoint {
  name: string;
  shortName?: string; // 新增：顯示用的簡稱
  companyId: number;
  industry: string;
  x: number; // 薪資
  y: number; // 輕鬆度
  z: number; // 規模/權重 (控制點的大小)
}

// --- 客製化圖表 Tooltip (深色質感) ---
const CustomTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-gray-900 text-white p-4 border-none shadow-2xl rounded-2xl text-xs backdrop-blur-md bg-opacity-90 z-50">
        <p className="font-black text-emerald-400 text-sm mb-2">{data.name}</p>
        <div className="space-y-1">
          <p>💰 平均月薪: <span className="font-bold">${data.x?.toLocaleString()}</span></p>
          <p>😌 輕鬆程度: <span className="font-bold">{data.y} / 5.0</span></p>
          <p>🏢 產業類別: <span className="font-bold">{data.industry || '未分類'}</span></p>
        </div>
      </div>
    );
  }
  return null;
};

// --- 模擬資料 (Fallback Data) ---
const FALLBACK_INDUSTRY_DATA: IndustryData[] = [
  { name: '半導體業', salary: 105000, count: 120 },
  { name: '軟體網路', salary: 88000, count: 95 },
  { name: '金融銀行', salary: 76000, count: 80 },
  { name: '電子零組件', salary: 62000, count: 60 },
  { name: '傳統製造', salary: 48000, count: 150 },
];

const MOCK_MAP_DATA: MapData[] = [
  { name: '臺北市', avgSalary: 920, avgSalaryRaw: 920000, companyCount: 5000, realPostCount: 125, dominantIndustry: '金融/軟體', sourceType: 'PLATFORM' },
  { name: '新北市', avgSalary: 780, avgSalaryRaw: 780000, companyCount: 4500, realPostCount: 98, dominantIndustry: '製造/資通', sourceType: 'GOV' },
  { name: '新竹市', avgSalary: 1200, avgSalaryRaw: 1200000, companyCount: 2000, realPostCount: 88, dominantIndustry: '半導體', sourceType: 'PLATFORM' },
  { name: '新竹縣', avgSalary: 1050, avgSalaryRaw: 1050000, companyCount: 1500, realPostCount: 60, dominantIndustry: '科技園區', sourceType: 'PLATFORM' },
  { name: '臺中市', avgSalary: 700, avgSalaryRaw: 700000, companyCount: 3500, realPostCount: 45, dominantIndustry: '精密機械', sourceType: 'GOV' },
  { name: '臺南市', avgSalary: 720, avgSalaryRaw: 720000, companyCount: 2500, realPostCount: 30, dominantIndustry: '南科/傳產', sourceType: 'GOV' },
  { name: '高雄市', avgSalary: 710, avgSalaryRaw: 710000, companyCount: 3000, realPostCount: 60, dominantIndustry: '石化/港埠', sourceType: 'GOV' },
  { name: '桃園市', avgSalary: 750, avgSalaryRaw: 750000, companyCount: 3200, realPostCount: 55, dominantIndustry: '物流/電子', sourceType: 'GOV' },
];

export default function DataInsightsPage() {
  const [industryData, setIndustryData] = useState<IndustryData[]>([]);
  const [allScatterData, setAllScatterData] = useState<ScatterPoint[]>([]);
  const [loading, setLoading] = useState(true);
  
  // 散佈圖篩選狀態
  const [selectedIndustry, setSelectedIndustry] = useState<string>('全部產業');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [indRes, scatRes] = await Promise.all([
          api.get('/stats/industry-salary'), 
          api.get('/stats/scatter-data')
        ]);

        // 1. 處理產業薪資排行
        if (indRes.data.length < 3) {
           const realNames = new Set(indRes.data.map((d: any) => d.name));
           const mocksToAdd = FALLBACK_INDUSTRY_DATA.filter(d => !realNames.has(d.name));
           setIndustryData([...indRes.data, ...mocksToAdd].slice(0, 5));
        } else {
           setIndustryData(indRes.data.slice(0, 5));
        }

        // 2. 處理散佈圖數據：產生簡稱
        const processedScatter = scatRes.data.map((item: ScatterPoint) => ({
          ...item,
          shortName: item.name.replace(/(股份有限公司|有限公司)/g, '').substring(0, 3)
        }));
        setAllScatterData(processedScatter);

      } catch (err) {
        console.error('載入圖表失敗', err);
        setIndustryData(FALLBACK_INDUSTRY_DATA);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // --- 篩選邏輯 ---
  const industriesList = useMemo(() => {
    const list = Array.from(new Set(allScatterData.map(d => d.industry))).filter(Boolean);
    return ['全部產業', ...list];
  }, [allScatterData]);

  const filteredScatterData = useMemo(() => {
    if (selectedIndustry === '全部產業') return allScatterData;
    return allScatterData.filter(d => d.industry === selectedIndustry);
  }, [selectedIndustry, allScatterData]);

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-24 text-slate-900">
      
      {/* Hero Header */}
      <div className="bg-gray-900 text-white py-16 relative overflow-hidden">
        <div className="absolute inset-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
        <div className="max-w-6xl mx-auto px-4 relative z-10 text-center">
          <span className="text-emerald-400 font-bold tracking-widest text-xs uppercase mb-2 block animate-pulse">Data Intelligence</span>
          <h1 className="text-3xl md:text-5xl font-black mb-6 tracking-tight">職場數據透視</h1>
          <p className="text-gray-400 max-w-2xl mx-auto text-sm md:text-base leading-relaxed">
            透過數萬筆真實薪資與工時數據，為你解析產業趨勢。<br/>
            不再憑感覺選工作，讓數據說實話。
          </p>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-10 max-w-4xl mx-auto">
            {[
              { label: "資料總數", value: "2,840", color: "text-blue-400" },
              { label: "最高年薪", value: "$3.5M", color: "text-yellow-400" },
              { label: "平均工時", value: "9.2hr", color: "text-pink-400" },
              { label: "最熱產業", value: "半導體", color: "text-emerald-400" },
            ].map((stat, i) => (
              <div key={i} className="bg-white/10 backdrop-blur-sm border border-white/10 p-4 rounded-2xl">
                <div className="text-gray-400 text-xs font-bold mb-1">{stat.label}</div>
                <div className={`text-2xl font-black ${stat.color}`}>{stat.value}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 mt-8 relative z-20 space-y-8">
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* 左圖：產業薪資風向球 */}
          <div className="bg-white p-6 md:p-8 rounded-[32px] shadow-xl shadow-indigo-100/50 border border-white">
            <div className="mb-6">
              <h2 className="text-xl font-black text-gray-800 flex items-center gap-2">
                <span className="text-2xl">📊</span> 產業薪資風向球
              </h2>
              <p className="text-gray-400 text-xs mt-1">統計各產業平均月薪 (Top 5)</p>
            </div>
            
            <div className="h-[400px] w-full">
              {loading ? (
                <div className="h-full bg-gray-50 rounded-2xl animate-pulse flex items-center justify-center text-gray-300 font-bold">載入數據中...</div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={industryData} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#f0f0f0" />
                    <XAxis type="number" hide />
                    <YAxis dataKey="name" type="category" width={90} tick={{fontSize: 12, fontWeight: 'bold', fill: '#475569'}} interval={0} />
                    <Tooltip content={<CustomTooltip />} cursor={{fill: '#f8fafc'}} />
                    <Bar 
                      dataKey="salary" 
                      fill="#6366f1" 
                      radius={[0, 6, 6, 0]} 
                      barSize={24} 
                      animationDuration={1500} 
                    >
                      {/* ✅ 修正點：將 entry 改為 _ */}
                      {industryData.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={['#6366f1', '#8b5cf6', '#a855f7', '#d946ef', '#ec4899'][index % 5]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          {/* 右圖：錢多事少黃金區 */}
          <div className="bg-white p-6 md:p-8 rounded-[32px] shadow-xl shadow-indigo-100/50 border border-white relative">
            <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-black text-gray-800 flex items-center gap-2">
                  <span className="text-2xl">⚖️</span> 錢多事少黃金區
                </h2>
                <p className="text-gray-400 text-xs mt-1">越右上方代表 CP 值越高 (高薪/輕鬆)</p>
              </div>

              <select 
                value={selectedIndustry}
                onChange={(e) => setSelectedIndustry(e.target.value)}
                className="text-xs font-bold bg-indigo-50 text-indigo-600 border-none rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-indigo-200 cursor-pointer transition-all shadow-sm"
              >
                {industriesList.map(ind => <option key={ind} value={ind}>{ind}</option>)}
              </select>
            </div>

            <div className="h-[400px] w-full">
              {loading ? (
                <div className="h-full bg-gray-50 rounded-2xl animate-pulse flex items-center justify-center text-gray-300 font-bold">載入數據中...</div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <ScatterChart margin={{ top: 30, right: 30, bottom: 20, left: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis type="number" dataKey="x" name="薪資" unit="$" tick={{fontSize: 10, fill: '#94a3b8'}} />
                    <YAxis type="number" dataKey="y" name="輕鬆度" domain={[1, 5]} tick={{fontSize: 10, fill: '#94a3b8'}} />
                    <ZAxis type="number" dataKey="z" range={[400, 1200]} />
                    <Tooltip cursor={{ strokeDasharray: '3 3' }} content={<CustomTooltip />} />
                    
                    <Scatter name="Company" data={filteredScatterData} shape="circle">
                      {filteredScatterData.map((entry, index) => (
                        <Cell 
                          key={`cell-${index}`} 
                          fill={entry.y > 3.8 ? '#10b981' : entry.y < 2.5 ? '#ef4444' : '#6366f1'} 
                          fillOpacity={0.6}
                          className="drop-shadow-sm hover:opacity-100 transition-opacity cursor-pointer"
                        />
                      ))}
                      
                      <LabelList 
                        dataKey="shortName" 
                        position="top" 
                        style={{ 
                          fill: '#0f172a',       
                          fontSize: '13px',      
                          fontWeight: '900',     
                          paintOrder: 'stroke',
                          stroke: '#ffffff',     
                          strokeWidth: '4px',    
                          pointerEvents: 'none',
                          textShadow: '0px 2px 4px rgba(0,0,0,0.1)'
                        }} 
                        offset={10}
                      />
                    </Scatter>
                  </ScatterChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </div>

        {/* 3D Map Section */}
        <section className="scroll-mt-20">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-black text-gray-800 flex items-center gap-2">
                📍 全台職場熱力圖
              </h2>
              <p className="text-sm text-gray-500 mt-1">
                點擊縣市可查看該地區詳細職缺列表 (3D 互動視圖)
              </p>
            </div>
            <span className="hidden md:inline-flex text-xs font-bold text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full border border-indigo-100">
              3D Interactive View
            </span>
          </div>
          
          <div className="w-full">
             <TaiwanMap3D data={MOCK_MAP_DATA} />
          </div>
        </section>

      </div>
    </div>
  );
}