import { useNavigate } from 'react-router-dom';
import CompanySearch from '../components/CompanySearch';
import { T } from '../constants/strings';

// 定義精選主題資料
const COLLECTIONS = [
  { id: 1, icon: '💰', title: '年薪百萬俱樂部', desc: '平均年薪超過 100 萬的頂尖企業', link: '/companies?tag=high-salary', filter: 'high-salary' },
  { id: 2, icon: '☕️', title: '準時下班好去處', desc: '工時正常、WLB 平衡的養老聖地', link: '/companies?tag=wlb', filter: 'wlb' },
  { id: 3, icon: '🚀', title: '成長飛快獨角獸', desc: '新創氛圍、升遷機會多的潛力股', link: '/companies?tag=startup', filter: 'startup' },
  { id: 4, icon: '🌏', title: '外商福利大揭密', desc: '特休多、薪資優的知名外商', link: '/companies?tag=foreign', filter: 'foreign' },
];

// 定義熱門標籤
const HOT_TAGS = ['#台積電', '#遠端工作', '#分紅', '#無經驗可', '#軟體工程師', '#外派機會', '#不加班', '#面試有筆試'];

export default function HomePage() {
  const navigate = useNavigate();

  // 處理搜尋選取
  const handleCompanySelect = (company: { id?: number; name: string }) => {
    if (company.id) navigate(`/company/${company.id}`);
  };

  // 處理標籤點擊
  const handleTagClick = (tag: string) => {
    navigate(`/companies?q=${encodeURIComponent(tag.replace('#', ''))}`);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      
      {/* --- 🌟 1. Hero Section --- */}
      <div className="relative bg-gradient-to-br from-indigo-100 via-purple-50 to-white border-b border-indigo-100/50 pb-48 pt-20 overflow-hidden">
        
        {/* 背景裝飾 */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full max-w-7xl pointer-events-none">
            <div className="absolute top-[-10%] right-[-5%] w-96 h-96 bg-purple-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob"></div>
            <div className="absolute top-[-10%] left-[-5%] w-96 h-96 bg-indigo-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-2000"></div>
        </div>

        <div className="max-w-4xl mx-auto px-4 text-center relative z-10">
          <span className="inline-block py-1 px-3 rounded-full bg-white text-indigo-600 text-xs font-black tracking-widest mb-6 border border-indigo-100 shadow-sm">
            {T.home.hero.tagline}
          </span>
          <h1 className="text-4xl md:text-6xl font-black text-gray-900 mb-6 tracking-tight leading-tight">
            {T.home.hero.headline.split('，').map((part, i, arr) => (
              <span key={i}>
                {part}{i < arr.length - 1 && '，'}
                {i === 0 && <br className="md:hidden" />}
              </span>
            ))}
          </h1>
          <p className="text-lg text-gray-600 mb-10 max-w-2xl mx-auto leading-relaxed font-medium whitespace-pre-line">
            {T.home.hero.subtitle}
          </p>
          
          {/* 搜尋框 */}
          <div className="max-w-xl mx-auto shadow-2xl shadow-indigo-200/50 rounded-2xl border border-white/50 bg-white/80 backdrop-blur-sm relative z-20">
             <CompanySearch onSelect={handleCompanySelect} />
          </div>
        </div>
      </div>

      {/* --- 🌟 2. Persona 引導 (核心分流) --- */}
      <div className="max-w-6xl mx-auto px-4 -mt-12 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* 1. 求職新手 */}
          <div className="group bg-white p-8 rounded-[32px] shadow-xl shadow-indigo-100/50 border border-white hover:border-indigo-200 hover:-translate-y-2 transition-all duration-300 flex flex-col items-start">
            <div className="w-14 h-14 bg-blue-50 rounded-2xl flex items-center justify-center text-3xl mb-6 group-hover:scale-110 transition-transform shadow-inner" aria-hidden="true">🔰</div>
            <h3 className="text-xl font-black text-gray-800 mb-2">{T.home.persona.newcomer.title}</h3>
            <p className="text-gray-500 text-sm leading-relaxed mb-6 flex-grow">
              {T.home.persona.newcomer.desc}
            </p>
            <button onClick={() => navigate('/latest-news')} className="text-blue-600 font-black text-sm flex items-center gap-1 group-hover:gap-2 transition-all bg-blue-50 px-4 py-2 rounded-full group-hover:bg-blue-600 group-hover:text-white">
              {T.home.persona.newcomer.cta} <span aria-hidden="true">→</span>
            </button>
          </div>

          {/* 2. 轉職加薪 */}
          <div className="group bg-white p-8 rounded-[32px] shadow-xl shadow-indigo-100/50 border border-white hover:border-indigo-200 hover:-translate-y-2 transition-all duration-300 flex flex-col items-start relative overflow-hidden ring-4 ring-transparent hover:ring-indigo-50">
            <div className="absolute top-4 right-4 bg-red-50 text-red-600 text-[10px] font-black px-2 py-1 rounded-lg">HOT</div>
            <div className="w-14 h-14 bg-emerald-50 rounded-2xl flex items-center justify-center text-3xl mb-6 group-hover:scale-110 transition-transform shadow-inner" aria-hidden="true">🚀</div>
            <h3 className="text-xl font-black text-gray-800 mb-2">{T.home.persona.switcher.title}</h3>
            <p className="text-gray-500 text-sm leading-relaxed mb-6 flex-grow">
              {T.home.persona.switcher.desc}
            </p>
            <button onClick={() => navigate('/salary-rank')} className="text-emerald-600 font-black text-sm flex items-center gap-1 group-hover:gap-2 transition-all bg-emerald-50 px-4 py-2 rounded-full group-hover:bg-emerald-600 group-hover:text-white">
              {T.home.persona.switcher.cta} <span aria-hidden="true">→</span>
            </button>
          </div>

          {/* 3. 資深職人 */}
          <div className="group bg-white p-8 rounded-[32px] shadow-xl shadow-indigo-100/50 border border-white hover:border-indigo-200 hover:-translate-y-2 transition-all duration-300 flex flex-col items-start">
            <div className="w-14 h-14 bg-indigo-50 rounded-2xl flex items-center justify-center text-3xl mb-6 group-hover:scale-110 transition-transform shadow-inner" aria-hidden="true">🛡️</div>
            <h3 className="text-xl font-black text-gray-800 mb-2">{T.home.persona.veteran.title}</h3>
            <p className="text-gray-500 text-sm leading-relaxed mb-6 flex-grow">
              {T.home.persona.veteran.desc}
            </p>
            <button onClick={() => navigate('/create-post')} className="text-indigo-600 font-black text-sm flex items-center gap-1 group-hover:gap-2 transition-all bg-indigo-50 px-4 py-2 rounded-full group-hover:bg-indigo-600 group-hover:text-white">
              {T.home.persona.veteran.cta} <span aria-hidden="true">→</span>
            </button>
          </div>

        </div>
      </div>

      {/* --- 🌟 3. 主題策展 --- */}
      <div className="max-w-6xl mx-auto px-4 py-24">
        <div className="text-center mb-12">
          <h2 className="text-2xl font-black text-gray-800 mb-2">{T.home.collections.title}</h2>
          <p className="text-gray-500 text-sm">{T.home.collections.subtitle}</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {COLLECTIONS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => navigate(item.link)}
              className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm hover:shadow-lg cursor-pointer transition-all hover:border-indigo-100 group text-left"
            >
              <div className="text-4xl mb-4 group-hover:scale-110 transition-transform origin-left" aria-hidden="true">{item.icon}</div>
              <h3 className="font-bold text-gray-800 text-lg mb-1">{item.title}</h3>
              <p className="text-gray-400 text-xs leading-relaxed">{item.desc}</p>
            </button>
          ))}
        </div>
      </div>

      {/* --- 🌟 4. 熱門關鍵字 --- */}
      <div className="bg-white py-16 border-t border-gray-100">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-xl font-black text-gray-800 mb-8 flex items-center justify-center gap-2"><span aria-hidden="true">🔥</span> {T.home.hotTags}</h2>
          <div className="flex flex-wrap justify-center gap-3">
            {HOT_TAGS.map((tag) => (
              <button key={tag} onClick={() => handleTagClick(tag)} className="px-5 py-2.5 bg-gray-50 text-gray-600 rounded-full text-sm font-bold border border-gray-100 hover:bg-indigo-50 hover:text-indigo-600 hover:border-indigo-200 transition-all active:scale-95">
                {tag}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* --- 🌟 5. 底部 CTA --- */}
      <div className="max-w-6xl mx-auto px-4 py-20 text-center">
        <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-[40px] p-12 md:p-16 relative overflow-hidden shadow-2xl">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -mr-16 -mt-16"></div>
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -ml-16 -mb-16"></div>
          <div className="relative z-10">
            <h2 className="text-3xl md:text-4xl font-black text-white mb-6">{T.home.bottomCta.title}</h2>
            <p className="text-gray-400 mb-10 max-w-2xl mx-auto text-lg">{T.home.bottomCta.desc}</p>
            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <button onClick={() => navigate('/create-post')} className="px-8 py-4 bg-white text-gray-900 rounded-2xl font-black hover:bg-gray-100 transition-all shadow-lg active:scale-95">{T.home.bottomCta.shareBtn}</button>
              <button onClick={() => navigate('/register')} className="px-8 py-4 bg-transparent border-2 border-gray-600 text-white rounded-2xl font-black hover:bg-gray-800 hover:border-gray-500 transition-all active:scale-95">{T.home.bottomCta.registerBtn}</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}