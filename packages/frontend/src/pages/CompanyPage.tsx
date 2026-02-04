// Path: src/pages/CompanyPage.tsx
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer 
} from 'recharts';

import api from '../api';

// --- 1. 定義資料介面 (配合後端 Entity 與 DTO) ---

interface Post {
  id: number;
  type: 'INTERVIEW' | 'WORK';
  title?: string; 
  salary: number;
  salaryUnit: string;
  createdAt: string;
  interviewExperience?: string;
  workContent?: string;
  jobTitle?: string;
  user?: { nickname: string };
  overallRating?: number;
  city: string;
  department: string;
}

interface CompanyData {
  id: number;
  name: string;
  stockCode?: string; // ✨ 新增：股票代號
  industry: string;
  taxId: string;
  capital: number;    // ✨ 新增：資本額
  address?: string;   // ✨ 新增：地址
  websiteUrl?: string;// ✨ 新增：官網連結
  reviewCount: number;
  
  // 統計數據 (由後端計算)
  stats?: {
    avgSalary: number;
    avgBonus: number;
    passRate: number;
    overallRating: number;
    salaryDataPoints: number;
    ratings: {
      environment: number;
      hr: number;
      interview: number;
      workload: number;
      overtime: number;
      atmosphere: number;
      manager: number;
    };
  };
  
  interviews: Post[]; // 後端回傳的面試陣列
  workShares: Post[]; // 後端回傳的職場陣列
}

// --- 2. 輔助函式 ---
const formatCapital = (val: number) => {
  if (!val) return '未公開';
  const yi = val / 100000000;
  if (yi >= 1) return `${yi.toFixed(1)} 億`;
  return `${(val / 10000).toFixed(0)} 萬`;
};

export default function CompanyPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [company, setCompany] = useState<CompanyData | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'ALL' | 'INTERVIEW' | 'WORK'>('ALL');

  useEffect(() => {
    const fetchCompany = async () => {
      try {
        const res = await api.get(`/companies/${id}`);
        setCompany(res.data);
      } catch (err) {
        console.error('Fetch company failed', err);
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchCompany();
  }, [id]);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
    </div>
  );

  if (!company) return (
    <div className="min-h-screen flex flex-col items-center justify-center text-gray-500">
        <p className="text-xl font-bold mb-4">找不到該公司資料</p>
        <button onClick={() => navigate('/companies')} className="text-indigo-600 hover:underline">返回列表</button>
    </div>
  );

  // 準備雷達圖數據
  const radarData = company.stats?.ratings ? [
    { subject: '工作氣氛', A: company.stats.ratings.atmosphere || 0, fullMark: 5 },
    { subject: '主管風格', A: company.stats.ratings.manager || 0, fullMark: 5 },
    { subject: '工作量(反)', A: 5 - (company.stats.ratings.workload || 0), fullMark: 5 }, // 反向指標
    { subject: '面試感受', A: company.stats.ratings.interview || 0, fullMark: 5 },
    { subject: 'HR 專業', A: company.stats.ratings.hr || 0, fullMark: 5 },
  ] : [];

  // 合併並排序文章
  const allPosts = [
      ...(company.interviews || []).map(p => ({ ...p, type: 'INTERVIEW' as const })),
      ...(company.workShares || []).map(p => ({ ...p, type: 'WORK' as const }))
  ].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  // 前端篩選 Tab
  const filteredPosts = allPosts.filter(p => {
    if (activeTab === 'ALL') return true;
    return p.type === activeTab;
  });

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-20">
      
      {/* --- 1. Hero Header (公司基本資料) --- */}
      <div className="bg-white border-b border-gray-100 shadow-sm relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-50 rounded-full blur-3xl opacity-50 -mr-20 -mt-20"></div>
        
        <div className="max-w-6xl mx-auto px-4 py-12 relative z-10">
          <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
            
            {/* Logo 區塊 */}
            <div className="w-24 h-24 bg-gray-50 rounded-3xl border border-gray-200 flex items-center justify-center text-4xl font-black text-gray-400 shadow-inner overflow-hidden">
               {/* 之後如果有 logoUrl 可以在這裡顯示 img */}
               {company.name.charAt(0)}
            </div>

            {/* 資訊區塊 */}
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-3 mb-2">
                <h1 className="text-3xl font-black text-gray-900 tracking-tight">{company.name}</h1>
                
                {/* 產業標籤 */}
                <span className="bg-indigo-100 text-indigo-700 text-xs font-bold px-2 py-1 rounded-md">
                  {company.industry || '未分類'}
                </span>
                
                {/* 股票代號 (如果有) */}
                {company.stockCode && (
                    <span className="bg-emerald-100 text-emerald-700 text-xs font-bold px-2 py-1 rounded-md font-mono">
                       {company.stockCode}
                    </span>
                )}
              </div>

              {/* Meta Data */}
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-gray-500 font-medium">
                <span>統編：{company.taxId}</span>
                <span>資本額：{formatCapital(company.capital)}</span>
                <span className="flex items-center gap-1">
                    📍 {company.address || (allPosts[0]?.city ? `${allPosts[0].city} (資料來源)` : '台灣')}
                </span>
                
                {/* 官網連結 */}
                {company.websiteUrl && (
                    <a href={company.websiteUrl} target="_blank" rel="noreferrer" className="text-indigo-600 hover:underline flex items-center gap-1">
                        🔗 官方網站
                    </a>
                )}
              </div>
              
              <div className="mt-3 flex items-center gap-2">
                 <span className="flex items-center gap-1 text-gray-800 font-bold bg-gray-100 px-3 py-1 rounded-full text-xs">
                    💬 共 {company.reviewCount} 篇情報
                 </span>
              </div>
            </div>
            
            {/* Action Button */}
            <div className="mt-4 md:mt-0">
               <button 
                 onClick={() => navigate('/create-post')}
                 className="bg-gray-900 text-white px-6 py-3 rounded-xl font-bold shadow-lg hover:bg-black hover:scale-105 transition-all flex items-center gap-2"
               >
                 <span>✍️</span> 我要在這分享
               </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-10 space-y-8">
        
        {/* --- 2. 數據儀表板 (Stats Dashboard) --- */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
           
           {/* A. 薪資概況卡 */}
           <div className="bg-white p-6 rounded-[24px] border border-gray-100 shadow-sm hover:shadow-md transition-all">
              <h3 className="font-bold text-gray-400 text-xs uppercase tracking-widest mb-6">Salary Overview</h3>
              <div className="flex items-baseline gap-2 mb-2">
                 <span className="text-4xl font-black text-indigo-600">
                   ${(company.stats?.avgSalary || 0).toLocaleString()}
                 </span>
                 <span className="text-xs text-gray-400 font-bold">/ 平均月薪</span>
              </div>
              <div className="flex items-baseline gap-2 mb-6">
                 <span className="text-2xl font-black text-emerald-500">
                   ${(company.stats?.avgBonus || 0).toLocaleString()}
                 </span>
                 <span className="text-xs text-gray-400 font-bold">/ 平均獎金 (年)</span>
              </div>
              
              <div className="w-full bg-gray-100 rounded-full h-1.5 mb-2 overflow-hidden">
                 <div className="bg-indigo-500 h-1.5 rounded-full" style={{ width: '70%' }}></div>
              </div>
              <p className="text-[10px] text-gray-400 text-right">
                  基於 {company.stats?.salaryDataPoints || 0} 筆薪資數據統計
              </p>
           </div>

           {/* B. 雷達分析圖 */}
           <div className="bg-white p-4 rounded-[24px] border border-gray-100 shadow-sm hover:shadow-md transition-all flex flex-col items-center">
              <h3 className="font-bold text-gray-400 text-xs uppercase tracking-widest w-full text-left mb-2 pl-2">Company Radar</h3>
              <div className="w-full h-[180px]">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart cx="50%" cy="50%" outerRadius="70%" data={radarData}>
                    <PolarGrid stroke="#f1f5f9" />
                    <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 'bold' }} />
                    <PolarRadiusAxis angle={30} domain={[0, 5]} tick={false} axisLine={false} />
                    <Radar name="Company" dataKey="A" stroke="#6366f1" strokeWidth={2} fill="#6366f1" fillOpacity={0.2} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
           </div>

           {/* C. 面試通過率與評分 */}
           <div className="bg-white p-6 rounded-[24px] border border-gray-100 shadow-sm hover:shadow-md transition-all flex flex-col justify-between">
              <div>
                <h3 className="font-bold text-gray-400 text-xs uppercase tracking-widest mb-4">Interview Stats</h3>
                <div className="flex justify-between items-center mb-4">
                   <span className="text-gray-600 font-bold text-sm">面試通過率</span>
                   <span className="text-2xl font-black text-gray-900">{company.stats?.passRate || 0}%</span>
                </div>
                <div className="flex justify-between items-center">
                   <span className="text-gray-600 font-bold text-sm">綜合推薦度</span>
                   <span className="text-2xl font-black text-yellow-400 flex items-center gap-1">
                     {company.stats?.overallRating || 0} <span className="text-sm">★</span>
                   </span>
                </div>
              </div>
              <div className="bg-orange-50 p-3 rounded-xl border border-orange-100 text-orange-800 text-xs font-bold leading-relaxed mt-4">
                 💡 {company.stats?.overallRating && company.stats.overallRating > 4 ? '這是一間備受好評的公司！' : '評價參考：建議多閱讀下方的詳細心得。'}
              </div>
           </div>
        </div>

        {/* --- 3. 詳細情報列表 (Tabs) --- */}
        <div>
           {/* Tab Headers */}
           <div className="flex items-center gap-2 mb-6 border-b border-gray-200 overflow-x-auto no-scrollbar">
             <button 
               onClick={() => setActiveTab('ALL')}
               className={`px-6 py-3 font-bold text-sm transition-all border-b-2 whitespace-nowrap ${activeTab === 'ALL' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-gray-400 hover:text-gray-600'}`}
             >
               全部情報 ({allPosts.length})
             </button>
             <button 
               onClick={() => setActiveTab('INTERVIEW')}
               className={`px-6 py-3 font-bold text-sm transition-all border-b-2 whitespace-nowrap ${activeTab === 'INTERVIEW' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-gray-400 hover:text-gray-600'}`}
             >
               面試心得
             </button>
             <button 
               onClick={() => setActiveTab('WORK')}
               className={`px-6 py-3 font-bold text-sm transition-all border-b-2 whitespace-nowrap ${activeTab === 'WORK' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-gray-400 hover:text-gray-600'}`}
             >
               工作甘苦
             </button>
           </div>

           {/* Post List */}
           <div className="space-y-4">
             {filteredPosts.length > 0 ? filteredPosts.map(post => (
               <div 
                 key={post.id}
                 onClick={() => navigate(post.type === 'INTERVIEW' ? `/interviews/${post.id}` : `/work-shares/${post.id}`)}
                 className="bg-white p-6 rounded-2xl border border-gray-100 hover:border-indigo-200 hover:shadow-lg transition-all cursor-pointer group"
               >
                  <div className="flex justify-between items-start mb-3">
                      <div className="flex items-center gap-3">
                          <span className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest ${
                            post.type === 'INTERVIEW' ? 'bg-indigo-50 text-indigo-600' : 'bg-emerald-50 text-emerald-600'
                          }`}>
                            {post.type === 'INTERVIEW' ? '面試' : '工作'}
                          </span>
                          <h4 className="font-bold text-gray-800 text-lg group-hover:text-indigo-600 transition">
                            {post.jobTitle || '職稱未公開'}
                          </h4>
                      </div>
                      <span className="text-xs font-bold text-gray-400 whitespace-nowrap">
                        {new Date(post.createdAt).toLocaleDateString()}
                      </span>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                      <div className="bg-gray-50 px-3 py-2 rounded-lg">
                         <p className="text-[10px] text-gray-400 font-bold uppercase">薪資 (Base)</p>
                         <p className="font-black text-gray-800">${post.salary.toLocaleString()}</p>
                      </div>
                      <div className="bg-gray-50 px-3 py-2 rounded-lg">
                         <p className="text-[10px] text-gray-400 font-bold uppercase">部門</p>
                         <p className="font-bold text-gray-800 truncate">{post.department || '未填寫'}</p>
                      </div>
                      <div className="col-span-2 md:col-span-2 bg-gray-50 px-3 py-2 rounded-lg">
                         <p className="text-[10px] text-gray-400 font-bold uppercase">心得摘要</p>
                         <p className="text-xs text-gray-600 truncate">
                           {post.type === 'INTERVIEW' ? post.interviewExperience : post.workContent}
                         </p>
                      </div>
                  </div>
                  
                  <div className="text-right">
                      <span className="text-xs font-black text-indigo-500 opacity-0 group-hover:opacity-100 transition-all translate-x-2 group-hover:translate-x-0">
                        查看完整內容 →
                      </span>
                  </div>
               </div>
             )) : (
               <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-gray-200">
                  <p className="text-gray-400 font-bold">尚無此分類的情報</p>
                  <button onClick={() => navigate('/create-post')} className="mt-4 text-indigo-600 font-black hover:underline">
                    成為第一個分享者！
                  </button>
               </div>
             )}
           </div>
        </div>

      </div>
    </div>
  );
}