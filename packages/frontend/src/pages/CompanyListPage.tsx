// Path: src/pages/CompanyListPage.tsx
import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { api } from '../api';
import CompanySearch from '../components/CompanySearch';
import { INDUSTRIES, FEATURED_INDUSTRIES, INDUSTRY_BY_VALUE } from '../constants/industries';

// --- 載入骨架卡 ---
const CompanyCardSkeleton = () => (
  <div className="bg-white p-6 rounded-[24px] border border-gray-100 shadow-sm animate-pulse">
    <div className="flex items-start gap-4 mb-3">
      <div className="w-14 h-14 bg-gray-200 rounded-2xl shrink-0"></div>
      <div className="flex-1 space-y-2">
        <div className="h-4 bg-gray-200 rounded w-3/4"></div>
        <div className="h-3 bg-gray-100 rounded w-1/2"></div>
      </div>
    </div>
    <div className="h-3 bg-gray-100 rounded w-2/3 mb-4"></div>
    <div className="pt-4 border-t border-gray-50 grid grid-cols-2 gap-4">
      <div className="space-y-2">
        <div className="h-2 bg-gray-100 rounded w-1/2"></div>
        <div className="h-4 bg-gray-200 rounded w-3/4"></div>
      </div>
      <div className="space-y-2">
        <div className="h-2 bg-gray-100 rounded w-1/2 ml-auto"></div>
        <div className="h-4 bg-gray-200 rounded w-3/4 ml-auto"></div>
      </div>
    </div>
  </div>
);

const SkeletonGrid = ({ count = 3 }: { count?: number }) => (
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
    {Array.from({ length: count }).map((_, i) => (
      <CompanyCardSkeleton key={i} />
    ))}
  </div>
);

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

  // 處理分類點擊 (更新 URL 參數為 value，保留其他 query)
  const handleCategoryClick = (industryValue: string) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (industryValue) next.set('industry', industryValue);
      else next.delete('industry');
      return next;
    });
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

  // 取得當前顯示的產業簡稱
  const getDisplayCategoryName = () => {
    const match = INDUSTRY_BY_VALUE[currentCategoryValue];
    return match?.shortLabel ?? currentCategoryValue;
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
                            {INDUSTRIES.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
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
            {FEATURED_INDUSTRIES.map((cat) => {
              const meta = INDUSTRY_BY_VALUE[cat.value];
              return (
                <button
                  key={cat.value}
                  type="button"
                  onClick={() => handleCategoryClick(cat.value)}
                  className={`p-5 rounded-[20px] border-2 ${cat.bg} transition-all hover:-translate-y-1 hover:shadow-lg flex flex-col items-center justify-center gap-3 text-center active:scale-95`}
                >
                  <span className="text-4xl" aria-hidden="true">{cat.icon}</span>
                  <span className="font-black text-sm">{meta?.shortLabel ?? cat.value}</span>
                </button>
              );
            })}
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
                <SkeletonGrid count={6} />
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
                <SkeletonGrid count={6} />
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {salaryCompanies.map((c) => <CompanyCard key={c.id} company={c} />)}
                </div>
              )}
          </section>

          {!loading && hotCompanies.length === 0 && (
             <div className="py-16 text-center bg-white rounded-2xl border border-dashed border-gray-200 px-6">
                <p className="text-gray-500 text-lg mb-2">😅 此分類暫無公司資料</p>
                <p className="text-gray-400 text-sm mb-6">幫我們補上第一筆，將獲得 50 T幣（20 + 30 開拓獎勵）</p>
                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                  <button
                    type="button"
                    onClick={() => navigate(`/create-post${currentCategoryValue ? `?industry=${encodeURIComponent(currentCategoryValue)}` : ''}`)}
                    className="inline-flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-6 py-3 rounded-full shadow-md transition"
                  >
                    🚀 成為第一位分享者
                  </button>
                  <button
                    type="button"
                    onClick={() => setSearchParams({})}
                    className="text-indigo-600 font-bold hover:underline px-6 py-3"
                  >
                    清除篩選條件
                  </button>
                </div>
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