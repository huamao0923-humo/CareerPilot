// Path: src/pages/LatestNewsPage.tsx
import { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api';

// --- 1. 資料型別定義 ---
interface Company {
  id: number;
  name: string;
}

interface BasePost {
  id: number;
  company: Company;
  companyId: number;
  jobTitle: string;
  city: string;
  salary: number;
  salaryUnit: string;
  bonusAmount?: number;
  yearEndBonusAmount?: number;
  salaryStructure?: any;
  createdAt: string;
  type: 'INTERVIEW' | 'WORK'; 
}

interface InterviewPost extends BasePost {
  type: 'INTERVIEW';
  interviewExperience: string;
  interviewStatus: string;
}

interface WorkSharePost extends BasePost {
  type: 'WORK';
  workContent: string;
  department: string;
  workYearsAtCompany: number;
}

type Post = InterviewPost | WorkSharePost;

// --- 2. 工具函式 ---

// 薪資 K 制格式化
const formatK = (val: number) => {
  if (!val || isNaN(val) || val <= 0) return '-';
  return (val / 1000).toFixed(0) + 'k';
};

// 統一獲取內文並截斷
const getTruncatedContent = (post: Post, limit: number) => {
  let raw = '';
  if (post.type === 'INTERVIEW') raw = post.interviewExperience;
  if (post.type === 'WORK') raw = post.workContent;
  
  const clean = raw.replace(/<[^>]+>/g, '').trim();
  if (!clean) return '';
  return clean.length > limit ? clean.substring(0, limit) + '...' : clean;
};

// --- 3. 走馬燈元件 (NewsTicker) ---
const NewsTicker = ({ posts }: { posts: Post[] }) => {
  const navigate = useNavigate();
  const scrollRef = useRef<HTMLDivElement>(null);
  const animationRef = useRef<number | null>(null);
  const positionRef = useRef(0); 

  useEffect(() => {
    const scrollContainer = scrollRef.current;
    if (!scrollContainer || posts.length === 0) return;
    const step = () => {
      if (scrollContainer) {
        positionRef.current += 0.5;
        if (positionRef.current >= scrollContainer.scrollWidth / 2) positionRef.current = 0;
        scrollContainer.scrollLeft = positionRef.current;
      }
      animationRef.current = requestAnimationFrame(step);
    };
    animationRef.current = requestAnimationFrame(step);
    return () => { if (animationRef.current) cancelAnimationFrame(animationRef.current); };
  }, [posts]);

  if (!posts || posts.length === 0) return null;
  const duplicatedPosts = [...posts, ...posts];

  return (
    <div className="relative w-full overflow-hidden py-6">
      <div className="absolute inset-y-0 left-0 w-20 bg-gradient-to-r from-gray-900 to-transparent z-10 pointer-events-none"></div>
      <div className="absolute inset-y-0 right-0 w-20 bg-gradient-to-l from-gray-900 to-transparent z-10 pointer-events-none"></div>
      
      <div ref={scrollRef} className="flex gap-4 overflow-x-hidden whitespace-nowrap py-2 no-scrollbar">
        {duplicatedPosts.map((post, index) => {
          const content = getTruncatedContent(post, 15);
          const title = post.jobTitle || "職稱未公開";
          
          const detailLink = post.type === 'INTERVIEW' 
            ? `/interviews/${post.id}` 
            : `/work-shares/${post.id}`;
          
          return (
            <div 
                key={`${post.id}-${index}`} 
                onClick={() => navigate(detailLink)} 
                className="inline-block w-80 bg-white/10 backdrop-blur-md border border-white/20 p-4 rounded-xl cursor-pointer hover:bg-white/20 transition-all shrink-0 select-none"
            >
               <div className="flex items-center gap-2 mb-2">
                  <span className={`text-[10px] px-2 py-0.5 rounded font-black ${post.type === 'INTERVIEW' ? 'bg-indigo-500 text-white' : 'bg-emerald-500 text-white'}`}>
                    {post.type === 'INTERVIEW' ? '面試' : '職場'}
                  </span>
                  <span className="text-xs font-bold text-gray-100 truncate">{title}</span>
               </div>
               <p className="text-sm font-bold text-white truncate">{content}</p>
               <div className="flex justify-between items-center text-[10px] text-gray-400 font-medium mt-2">
                  <span>{post.company?.name}</span>
                  <span>{new Date(post.createdAt).toLocaleDateString()}</span>
               </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// --- 4. 文章卡片元件 (PostCard) ---
const PostCard = ({ post }: { post: Post }) => {
    const displayCompanyName = post.company?.name || '未知公司';
    const displayJobTitle = post.jobTitle || '職稱未填';
    const contentPreview = getTruncatedContent(post, 35) || "點擊查看更多詳細內容...";

    // 🔥 修正薪資顯示邏輯
    let displayMonthly = 0;
    let displayAnnual = 0;
    const rawSalary = Number(post.salary) || 0;

    if (post.salaryUnit === 'ANNUAL') {
        // 若原本是年薪：顯示原始年薪，月薪概抓除以14
        displayAnnual = rawSalary;
        displayMonthly = Math.round(rawSalary / 14);
    } else if (post.salaryUnit === 'MONTHLY') {
        // 若原本是月薪：顯示原始月薪，年薪概抓 * (12 + 獎金)
        displayMonthly = rawSalary;
        const bonusMonths = (post.bonusAmount || 0) + (post.yearEndBonusAmount || 0);
        // 若沒填獎金預設保底 13 個月
        displayAnnual = rawSalary * (12 + (bonusMonths > 0 ? bonusMonths : 1)); 
    } else {
        // 時薪轉月薪 (x 8hr x 22day)
        displayMonthly = rawSalary * 8 * 22;
        displayAnnual = displayMonthly * 13;
    }

    const detailLink = post.type === 'INTERVIEW' 
        ? `/interviews/${post.id}` 
        : `/work-shares/${post.id}`;

    return (
        <Link to={detailLink} className="block group h-full">
            <div className="bg-white rounded-3xl p-6 border-2 border-gray-50 shadow-sm hover:shadow-2xl hover:border-indigo-100 transition-all duration-300 h-full flex flex-col justify-between relative overflow-hidden">
                <div className={`absolute -top-10 -right-10 w-40 h-40 rounded-full blur-3xl opacity-5 transition-opacity group-hover:opacity-10 ${post.type === 'INTERVIEW' ? 'bg-indigo-600' : 'bg-emerald-600'}`}></div>

                <div>
                  <div className="flex justify-between items-center mb-4 relative z-10">
                    <span className={`px-3 py-1 rounded-full text-[11px] font-black tracking-tighter uppercase ${post.type === 'INTERVIEW' ? 'bg-indigo-600 text-white' : 'bg-emerald-600 text-white'}`}>
                        {post.type === 'INTERVIEW' ? 'INTERVIEW' : 'WORK LIFE'}
                    </span>
                    <span className="text-gray-400 text-xs font-medium">{new Date(post.createdAt).toLocaleDateString()}</span>
                  </div>

                  {/* 公司與職稱 */}
                  <h3 className="text-xl font-black text-gray-900 mb-1 group-hover:text-indigo-600 transition-colors line-clamp-1">
                    {displayCompanyName}
                  </h3>
                  <div className="flex items-center gap-2 text-gray-600 text-sm font-bold mb-4">
                    <span>{displayJobTitle}</span>
                    <span className="text-gray-300">|</span>
                    <span className="flex items-center gap-1">📍 {post.city}</span>
                  </div>

                  {/* 內文預覽 */}
                  <p className="text-gray-600 text-base leading-relaxed mb-6 font-medium break-words">
                    {contentPreview}
                    <span className={`ml-1 text-sm font-black hover:underline ${post.type === 'INTERVIEW' ? 'text-indigo-500' : 'text-emerald-500'}`}>
                        ...詳情
                    </span>
                  </p>
                </div>

                {/* 雙薪資顯示 */}
                <div className="grid grid-cols-2 gap-4 pt-5 border-t border-gray-100 mt-auto">
                   <div className="bg-gray-50 rounded-2xl p-3 text-center border border-gray-200">
                      <span className="text-[10px] text-gray-500 font-black uppercase block mb-1">
                        {post.salaryUnit === 'ANNUAL' ? '月薪 (估算)' : '月薪 (Base)'}
                      </span>
                      <span className={`text-2xl font-black ${post.type === 'INTERVIEW' ? 'text-indigo-600' : 'text-emerald-600'}`}>
                          {formatK(displayMonthly)}
                      </span>
                   </div>
                   
                   <div className="bg-indigo-50/50 rounded-2xl p-3 text-center border border-indigo-100">
                      <span className="text-[10px] text-indigo-400 font-black uppercase block mb-1">
                        {post.salaryUnit === 'ANNUAL' ? '年薪 (Total)' : '年薪 (預估)'}
                      </span>
                      <span className="text-2xl font-black text-gray-800">
                          {formatK(displayAnnual)}
                      </span>
                   </div>
                </div>
            </div>
        </Link>
    );
};

// --- 5. 主頁面 ---
export default function LatestNewsPage() {
  const [interviewPosts, setInterviewPosts] = useState<Post[]>([]);
  const [workPosts, setWorkPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [resInterview, resWork] = await Promise.all([
            api.get('/interviews'),
            api.get('/work-shares')
        ]);

        const interviews = (resInterview.data || []).map((item: any) => ({ ...item, type: 'INTERVIEW' }));
        const works = (resWork.data || []).map((item: any) => ({ ...item, type: 'WORK' }));

        setInterviewPosts(interviews.slice(0, 6));
        setWorkPosts(works.slice(0, 6));

      } catch (err) {
        console.error('Fetch data failed', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <div className="min-h-screen bg-[#FDFDFD] pb-24">
      {/* Hero Section */}
      <div className="bg-[#0F172A] text-white py-20 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]"></div>
        <div className="max-w-6xl mx-auto px-4 relative z-10 text-center">
          <h1 className="text-4xl md:text-6xl font-black mb-6 tracking-tighter">最新職場情報</h1>
          <p className="text-gray-400 max-w-xl mx-auto text-base md:text-lg mb-10 font-medium">
            匯集全台真實面試與職場薪資數據
          </p>
          {!loading && <NewsTicker posts={[...interviewPosts, ...workPosts]} />}
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-6 -mt-10 relative z-20 space-y-20">
         
         {/* 區塊 1: 面試心得 (Interview) */}
         <div>
             <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-3 pl-2 border-l-4 border-indigo-600">
                   <h2 className="text-3xl font-black text-gray-900 tracking-tight">🎯 面試心得精選</h2>
                </div>
             </div>
             
             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {loading ? (
                    [...Array(3)].map((_, i) => <div key={i} className="h-72 bg-white rounded-3xl animate-pulse border border-gray-100 shadow-sm"></div>)
                ) : interviewPosts.length > 0 ? (
                    interviewPosts.map(post => <PostCard key={post.id} post={post} />)
                ) : (
                    <div className="col-span-full py-12 bg-white rounded-3xl border-2 border-dashed border-gray-100 text-center text-gray-400">
                        尚無面試分享
                    </div>
                )}
             </div>
         </div>

         {/* 區塊 2: 職場甘苦 (Work) */}
         <div>
             <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-3 pl-2 border-l-4 border-emerald-600">
                   <h2 className="text-3xl font-black text-gray-900 tracking-tight">☕ 職場甘苦分享</h2>
                </div>
             </div>
             
             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {loading ? (
                    [...Array(3)].map((_, i) => <div key={i} className="h-72 bg-white rounded-3xl animate-pulse border border-gray-100 shadow-sm"></div>)
                ) : workPosts.length > 0 ? (
                    workPosts.map(post => <PostCard key={post.id} post={post} />)
                ) : (
                    <div className="col-span-full py-12 bg-white rounded-3xl border-2 border-dashed border-gray-100 text-center text-gray-400">
                        尚無職場分享
                    </div>
                )}
             </div>
         </div>

      </div>
    </div>
  );
}