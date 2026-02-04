// Path: src/pages/CompanyListPage.tsx
// Force Update: 2025-12-28 - Trigger Vercel Deploy
import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { api } from '../api'; 
import CompanySearch from '../components/CompanySearch';

// 🔥 1. 定義對照表：標籤(顯示用) vs 值(搜尋用 - 對應政府資料庫)
const INDUSTRY_OPTIONS = [
  { label: "半導體業（含設計、代工、封測）", value: "半導體業" },
  { label: "電腦及週邊設備業（含伺服器、筆電）", value: "電腦及週邊設備業" },
  { label: "電子零組件業（含 PCB、被動元件）", value: "電子零組件業" },
  { label: "光電業（面板、LED、太陽能）", value: "光電業" },
  { label: "資訊服務業（軟體、系統整合）", value: "資訊服務業" }, // 包含軟體服務
  { label: "金融保險業（銀行、證券、保險）", value: "金融保險" },
  { label: "貿易百貨（量販、超商、百貨）", value: "貿易百貨" },
  { label: "航運業（海運、航空、物流）", value: "航運業" },
  { label: "觀光餐旅（連鎖餐飲、飯店）", value: "觀光餐旅" }, // 包含餐飲
  { label: "建材營造（土木、建築）", value: "建材營造" },
  { label: "生技醫療（製藥、醫材）", value: "生技醫療" },
  { label: "化學工業（石化、塑膠原料）", value: "化學工業" },
  { label: "電機機械（工具機、自動化）", value: "電機機械" },
  { label: "電器電纜（重電、電纜）", value: "電器電纜" },
  { label: "鋼鐵工業", value: "鋼鐵工業" },
  { label: "食品工業", value: "食品工業" },
  { label: "數位雲端（電商、雲端服務）", value: "數位雲端" },
  { label: "通信網路業", value: "通信網路業" },
  { label: "其他產業", value: "其他" }
];

// --- ⭐ 星星評分元件 ---
const StarRating = ({ rating }: { rating: number }) => {
  const score = rating || 0;
  const fullStars = Math.floor(score);
  return (
    <div className="flex items-center gap-0.5">
      <span className="text-[11px] font-bold text-gray-400 mr-1.5">推薦指數</span>
      {[...Array(5)].map((_, i) => (
        <span key={i} className={`text-sm ${i < fullStars ? 'text-yellow-400' : 'text-gray-200'}`}>
          ★
        </span>
      ))}
      <span className="text-[10px] text-gray-400 ml-1 font-bold">({score.toFixed(1)})</span>
    </div>
  );
};

// --- ⭐ CompanyCard 元件 ---
const CompanyCard = ({ company }: { company: any }) => {
  return (
    <Link 
      to={`/company/${company.id}`} 
      className="bg-white p-6 rounded-[24px] border border-gray-100 shadow-sm hover:shadow-xl hover:border-indigo-200 transition-all duration-300 group flex flex-col justify-between h-full relative no-underline"
    >
      <div>
        <div className="flex items-start gap-4 mb-3">
          <div className="w-14 h-14 bg-gray-50 rounded-2xl flex items-center justify-center text-xl font-black text-indigo-300 border border-gray-100 group-hover:bg-indigo-600 group-hover:text-white transition shrink-0 shadow-inner">
            {company.name ? company.name.charAt(0) : 'C'}
          </div>
          <div className="overflow-hidden flex-1">
            <h3 className="font-black text-gray-800 text-lg group-hover:text-indigo-600 transition truncate leading-tight mb-1">
              {company.name}
            </h3>
            <span className="text-[11px] font-bold text-gray-400 bg-gray-50 px-2 py-0.5 rounded inline-block truncate max-w-full">
              {company.industry || '未分類'}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 mb-4 pl-1">
            <StarRating rating={company.overallRating} />
            <span className="text-xs text-gray-400 font-bold">({company.reviewCount || 0} 篇心得)</span>
        </div>
      </div>

      <div className="pt-4 border-t border-gray-50 grid grid-cols-2 gap-4">
        <div>
            <p className="text-[10px] text-gray-400 font-bold mb-0.5 uppercase tracking-wide">平均月薪</p>
            <p className="text-indigo-600 font-black text-sm">
                {company.avgSalary ? `$${Number(company.avgSalary).toLocaleString()}` : '---'}
            </p>
        </div>
        
        <div className="text-right">
            <p className="text-[10px] text-gray-400 font-bold mb-0.5 uppercase tracking-wide">平均獎金</p>
            <p className="text-emerald-600 font-black text-sm">
                {company.avgBonus ? `$${Number(company.avgBonus).toLocaleString()}` : '---'}
            </p>
        </div>
      </div>
    </Link>
  );
};

export default function CompanyListPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const currentCategoryValue = searchParams.get('industry') || '';

  const [hotCompanies, setHotCompanies] = useState<any[]>([]); 
  const [salaryCompanies, setSalaryCompanies] = useState<any[]>([]); 
  const [loading, setLoading] = useState(false);

  // 處理搜尋框選取
  const handleCompanySearchSelect = (company: { id?: number; name: string; taxId: string }) => {
    if (company.id) navigate(`/company/${company.id}`);
  };

  // 處理分類點擊 (更新 URL 參數為 value)
  const handleCategoryClick = (industryValue: string) => {
    setSearchParams({ industry: industryValue });
    const resultsSection = document.getElementById('company-list-section');
    if (resultsSection) resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  // 🔥 2. 抓取資料
  useEffect(() => {
    const fetchCompanies = async () => {
      setLoading(true);
      try {
        // 直接傳遞 value，後端會用 LIKE 搜尋
        const queryParam = currentCategoryValue ? `?industry=${encodeURIComponent(currentCategoryValue)}` : '';
        
        console.log(`[Frontend] Fetching companies with: ${queryParam}`);

        const [hotRes, salaryRes] = await Promise.all([
          api.get(`/companies/rankings/hot${queryParam}`),
          api.get(`/companies/rankings/high-salary${queryParam}`)
        ]);

        setHotCompanies(hotRes.data.slice(0, 6)); 
        setSalaryCompanies(salaryRes.data.slice(0, 6));

      } catch (error) {
        console.error('Fetch companies failed', error);
        setHotCompanies([]);
        setSalaryCompanies([]);
      } finally {
        setLoading(false);
      }
    };
    fetchCompanies();
  }, [currentCategoryValue]);

  // 🔥 3. 快速分類按鈕 (value 需對應後端資料庫)
  const categories = [
    { icon: '💻', name: '半導體', value: "半導體業", bg: 'bg-blue-50 text-blue-600 border-blue-100 hover:border-blue-400' },
    { icon: '💰', name: '金融業', value: "金融保險", bg: 'bg-green-50 text-green-600 border-green-100 hover:border-green-400' },
    { icon: '🌐', name: '軟體資訊', value: "資訊服務業", bg: 'bg-indigo-50 text-indigo-600 border-indigo-100 hover:border-indigo-400' },
    { icon: '🛍️', name: '批發零售', value: "貿易百貨", bg: 'bg-orange-50 text-orange-600 border-orange-100 hover:border-orange-400' },
    { icon: '💊', name: '生技醫藥', value: "生技醫療", bg: 'bg-red-50 text-red-600 border-red-100 hover:border-red-400' },
    { icon: '🏗️', name: '營造建築', value: "建材營造", bg: 'bg-amber-50 text-amber-600 border-amber-100 hover:border-amber-400' },
    { icon: '🛳️', name: '運輸物流', value: "航運業", bg: 'bg-cyan-50 text-cyan-600 border-cyan-100 hover:border-cyan-400' },
    { icon: '🍔', name: '餐飲服務', value: "觀光餐旅", bg: 'bg-rose-50 text-rose-600 border-rose-100 hover:border-rose-400' },
  ];

  // 取得當前顯示的產業簡稱
  const getDisplayCategoryName = () => {
      // 嘗試從 categories 找
      const matchCat = categories.find(c => c.value === currentCategoryValue);
      if (matchCat) return matchCat.name;

      // 嘗試從 INDUSTRY_OPTIONS 找
      const matchOpt = INDUSTRY_OPTIONS.find(o => o.value === currentCategoryValue);
      if (matchOpt) return matchOpt.label.split('（')[0]; // 取括號前的文字

      return currentCategoryValue;
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      
      {/* Hero 區塊 */}
      <div className="bg-gray-900 text-white py-16 relative overflow-visible">
        <div className="absolute inset-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] pointer-events-none"></div>
        
        <div className="max-w-4xl mx-auto px-4 relative z-10 text-center">
          <span className="text-emerald-400 font-bold tracking-widest text-xs uppercase mb-2 block animate-pulse">
              DISCOVER & CONNECT
          </span>
          <h1 className="text-3xl md:text-5xl font-black mb-6 tracking-tight text-white">
              探索全台幸福企業
          </h1>
          <p className="text-gray-400 max-w-2xl mx-auto text-sm md:text-base mb-10">
              海量職缺與真實評價，助你找到心目中的理想職場。<br/>
              輸入公司名稱，立即查看詳細情報。
          </p>

          <div className="max-w-2xl mx-auto relative z-50">
             <div className="bg-white p-2 rounded-2xl shadow-xl shadow-gray-900/50 border border-gray-700 text-gray-900">
                <CompanySearch onSelect={handleCompanySearchSelect} />
             </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-12 relative z-0">
        
        {/* 精確篩選區塊 */}
        <div className="mb-14 relative">
            <div className="bg-orange-300/20 backdrop-blur-sm rounded-[24px] p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6 border border-orange-200">
                <div>
                    <h2 className="text-2xl font-black text-orange-700 mb-2">精確篩選產業</h2>
                    <p className="text-orange-600/80 text-sm font-medium">快速鎖定您感興趣的職涯領域，查看頂尖企業</p>
                </div>
                <div className="w-full md:w-auto relative z-10">
                    <div className="relative">
                        <select 
                            className="w-full md:w-80 bg-white border border-orange-200 text-orange-800 py-3.5 px-5 rounded-2xl shadow-sm outline-none appearance-none font-bold cursor-pointer hover:border-orange-400 transition-colors"
                            value={currentCategoryValue}
                            onChange={(e) => handleCategoryClick(e.target.value)}
                        >
                            <option value="">-- 全部熱門產業 --</option>
                            {/* 使用 value 作為 option 的值 */}
                            {INDUSTRY_OPTIONS.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                        </select>
                        <div className="absolute right-4 top-1/2 -translate-y-1/2 text-orange-400 pointer-events-none">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M19 9l-7 7-7-7" />
                            </svg>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        {/* 快速分類按鈕區塊 */}
        <div className="mb-14">
          <h2 className="text-xl font-black text-gray-800 mb-6 flex items-center gap-3">
            <span className="w-2 h-8 bg-indigo-600 rounded-full"></span>📂 快速分類
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
            {categories.map((cat) => (
              <button 
                key={cat.name} 
                // 傳遞正確的 value (如 "半導體業")
                onClick={() => handleCategoryClick(cat.value)} 
                className={`p-5 rounded-[20px] border-2 ${cat.bg} transition-all hover:-translate-y-1 hover:shadow-lg flex flex-col items-center justify-center gap-3 text-center active:scale-95`}
              >
                <span className="text-4xl">{cat.icon}</span>
                <span className="font-black text-sm">{cat.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* 公司列表區塊 */}
        <div id="company-list-section" className="space-y-16 scroll-mt-24">
          
          {/* 熱門排行 */}
          <section>
            <h2 className="text-2xl font-black text-gray-800 mb-6 flex items-center gap-2">
                🏆 {currentCategoryValue ? `🔍 ${getDisplayCategoryName()} - 熱門排行` : '熱門公司排行'}
            </h2>
            {loading ? (
                <div className="flex justify-center py-20 bg-white rounded-3xl border border-dashed border-gray-200">
                    <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600"></div>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {hotCompanies.map((c) => <CompanyCard key={c.id} company={c} />)}
                </div>
            )}
          </section>

          {/* 高薪排行 */}
          <section>
              <h2 className="text-2xl font-black text-gray-800 mb-6 flex items-center gap-2">
                  💰 {currentCategoryValue ? `🔍 ${getDisplayCategoryName()} - 高薪排行` : '高薪資企業排行'}
              </h2>
              {loading ? (
                <div className="h-40 bg-gray-50 rounded-3xl animate-pulse"></div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {salaryCompanies.map((c) => <CompanyCard key={c.id} company={c} />)}
                </div>
              )}
          </section>

          {!loading && hotCompanies.length === 0 && (
             <div className="py-20 text-center bg-white rounded-2xl border border-dashed border-gray-200">
                <p className="text-gray-400 text-lg">😅 此分類暫無公司資料</p>
                <button 
                   onClick={() => setSearchParams({})} 
                   className="mt-4 text-indigo-600 font-bold hover:underline"
                >
                   清除篩選條件
                </button>
             </div>
          )}
        </div>

        {/* 底部 CTA */}
        <div className="mt-24 bg-gray-900 rounded-[40px] p-10 md:p-16 text-center relative overflow-hidden shadow-2xl">
           <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:20px_20px]"></div>
           <div className="relative z-10">
             <h2 className="text-2xl md:text-4xl font-black text-white mb-4">找不到公司？歡迎來留下您寶貴評論 !!</h2>
             <p className="text-gray-400 mb-10 max-w-2xl mx-auto text-lg">您的每一份情報都是求職者的明燈。立即建立公司第一筆資料，解鎖社群貢獻獎勵。</p>
             <button 
               onClick={() => navigate('/create-post')}
               className="bg-white text-gray-900 px-10 py-4 rounded-full font-black hover:bg-indigo-50 hover:scale-105 transition-all shadow-xl flex items-center gap-2 mx-auto"
             >
               🚀 立即發布情報
             </button>
           </div>
        </div>

      </div>
    </div>
  );
}