// Path: src/pages/PostDetailPage.tsx
import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../api';
import { useToast } from '../components/ui/Toast';
import { getApiErrorMessage } from '../lib/apiError';
import { T } from '../constants/strings';

interface Props {
  type?: 'INTERVIEW' | 'WORK';
}

// 評分項目的中文對照表
const RATING_LABELS: Record<string, string> = {
  environmentRating: '公司環境',
  hrRating: 'HR 態度',
  interviewContentRating: '面試專業度',
  replyEfficiencyRating: '回覆效率',
  futureDevelopmentRating: '未來發展性',
  // 職場現況專用
  workloadRating: '工作負荷 (反向)',
  overtimeRating: '加班頻率 (反向)',
  teamAtmosphereRating: '團隊氣氛',
  managerStyleRating: '主管風格',
};

export default function PostDetailPage({ type }: Props) {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [post, setPost] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // 優先使用 prop；fallback 看 API 回傳的 post.type
  const isInterview = type ? type === 'INTERVIEW' : post?.type === 'INTERVIEW';
  const typeLabel = isInterview ? T.postDetail.interviewLabel : T.postDetail.workLabel;
  const typeColor = isInterview ? 'text-indigo-600 bg-indigo-50' : 'text-emerald-600 bg-emerald-50';

  useEffect(() => {
    const fetchPost = async () => {
      try {
        // type 由 prop 決定，避免依賴 pathname
        const endpoint = type === 'INTERVIEW' ? `/interviews/${id}` : `/work-shares/${id}`;
        const res = await api.get(endpoint);
        setPost(res.data);
      } catch (err) {
        toast.error(getApiErrorMessage(err, T.postDetail.notFound));
        navigate('/latest-news', { replace: true });
      } finally {
        setLoading(false);
      }
    };
    fetchPost();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, type]);

  if (loading) return <div className="min-h-screen flex items-center justify-center">載入中...</div>;
  if (!post) return null;

  // --- 💰 薪資計算邏輯 ---
  const rawSalary = Number(post.salary) || 0;
  const bonus = Number(post.bonusAmount) || 0; // 分紅 (月)
  const yearEnd = Number(post.yearEndBonusAmount) || 0; // 年終 (月)
  
  let displayMain = '';     // 主顯示 (大字)
  let displaySub = '';      // 副顯示 (估算)
  let salaryLabel = '';     // 標籤 (月薪/年薪)

  if (post.salaryUnit === 'ANNUAL') {
      salaryLabel = '年薪 (Total)';
      displayMain = `$${(rawSalary / 10000).toFixed(1)} 萬`;
      const estMonthly = Math.round(rawSalary / 14);
      displaySub = `≈ 月薪 ${estMonthly.toLocaleString()}`;
  } else if (post.salaryUnit === 'MONTHLY') {
      salaryLabel = '月薪 (Base)';
      displayMain = `$${rawSalary.toLocaleString()}`;
      const totalMonths = 12 + (bonus + yearEnd > 0 ? bonus + yearEnd : 1);
      const estAnnual = Math.round(rawSalary * totalMonths / 10000);
      displaySub = `≈ 年薪 ${estAnnual} 萬`;
  } else {
      salaryLabel = '時薪';
      displayMain = `$${rawSalary.toLocaleString()}`;
      displaySub = `≈ 月薪 ${(rawSalary * 8 * 22).toLocaleString()}`;
  }

  // --- 📊 評分整理 ---
  const ratings = Object.keys(post)
    .filter(key => key.endsWith('Rating') && post[key] > 0)
    .map(key => ({
        label: RATING_LABELS[key] || key,
        value: post[key]
    }));

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-4xl mx-auto bg-white rounded-3xl shadow-xl overflow-hidden border border-gray-100">
        
        {/* Header 區塊 */}
        <div className={`p-8 ${isInterview ? 'bg-gradient-to-r from-indigo-600 to-purple-600' : 'bg-gradient-to-r from-emerald-600 to-teal-600'} text-white`}>
          <div className="flex flex-wrap items-center gap-3 mb-4">
             {/* 修正 typeColor 讀取報錯 */}
             <span className={`px-3 py-1 backdrop-blur-md rounded-full text-xs font-bold border border-white/30 ${typeColor}`}>
                {typeLabel}
             </span>
             <span className="text-xs font-medium text-gray-200">發布於 {new Date(post.createdAt).toLocaleDateString()}</span>
          </div>
          
          {/* 公司名稱 (點擊連結) */}
          <h1 className="text-3xl md:text-4xl font-black mb-2 hover:underline cursor-pointer inline-block">
            <Link to={`/company/${post.companyId}`}>
                {post.company?.name} ↗
            </Link>
          </h1>

          {/* 職稱 + 部門 併排顯示 */}
          <div className="flex items-center gap-3 text-lg font-medium opacity-90 mt-2">
             <span className="font-bold">{post.jobTitle}</span>
             {post.department && (
                 <>
                    <span className="opacity-60">|</span>
                    <span>{post.department}</span>
                 </>
             )}
          </div>
        </div>

        <div className="p-8 space-y-10">
          
          {/* --- 資訊總覽區塊 --- */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
             {/* A. 薪資結構區 */}
             <div className="md:col-span-2 bg-gray-50 p-5 rounded-2xl border border-gray-200">
                <h3 className="text-xs font-bold text-gray-400 uppercase mb-4 tracking-wider">💰 薪資結構</h3>
                <div className="flex items-center justify-between mb-4">
                    <div>
                        <p className="text-xs text-gray-500 font-bold mb-1">{salaryLabel}</p>
                        <p className={`text-3xl font-black ${isInterview ? 'text-indigo-600' : 'text-emerald-600'}`}>
                            {displayMain}
                        </p>
                        <p className="text-xs text-gray-400 mt-1">{displaySub}</p>
                    </div>
                    {/* 獎金與年終數據 */}
                    {(bonus > 0 || yearEnd > 0) && (
                        <div className="text-right space-y-2">
                            {bonus > 0 && (
                              <div className="bg-white px-3 py-1 rounded border border-gray-200 shadow-sm">
                                  <span className="text-xs text-gray-500 font-bold mr-2">分紅</span>
                                  <span className="font-black text-gray-800">{bonus} 個月</span>
                              </div>
                            )}
                            {yearEnd > 0 && (
                              <div className="bg-white px-3 py-1 rounded border border-gray-200 shadow-sm">
                                  <span className="text-xs text-gray-500 font-bold mr-2">年終</span>
                                  <span className="font-black text-gray-800">{yearEnd} 個月</span>
                              </div>
                            )}
                        </div>
                    )}
                </div>
             </div>

             {/* B. 基本資訊 (地點、時間) */}
             <div className="bg-gray-50 p-5 rounded-2xl border border-gray-200 space-y-4">
                <h3 className="text-xs font-bold text-gray-400 uppercase mb-2 tracking-wider">📍 相關資訊</h3>
                <div>
                    <p className="text-xs text-gray-500 font-bold">工作地點</p>
                    <p className="font-bold text-gray-800">{post.city}</p>
                </div>
                <div>
                    <p className="text-xs text-gray-500 font-bold">{isInterview ? '面試年月' : '在職年月'}</p>
                    <p className="font-bold text-gray-800">
                        {isInterview ? (post.interviewDate || '未提供') : (post.startDate || '未提供')}
                    </p>
                </div>
             </div>
          </div>

          {/* --- 評分區塊 --- */}
          {ratings.length > 0 && (
              <div>
                  <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                      <span>📊</span> 詳細評分
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                      {ratings.map((r, idx) => (
                          <div key={idx} className="bg-white border border-gray-100 p-4 rounded-xl shadow-sm">
                              <div className="flex justify-between items-center mb-2">
                                  <span className="text-xs font-bold text-gray-500">{r.label}</span>
                                  <span className="font-black text-indigo-600">{r.value}.0</span>
                              </div>
                              <div className="w-full bg-gray-100 rounded-full h-2">
                                  <div 
                                    className={`h-2 rounded-full ${r.value >= 4 ? 'bg-green-500' : r.value >= 3 ? 'bg-yellow-400' : 'bg-red-400'}`} 
                                    style={{ width: `${(r.value / 5) * 100}%` }}
                                  ></div>
                              </div>
                          </div>
                      ))}
                  </div>
              </div>
          )}

          {/* 內文心得 */}
          <div className="prose max-w-none">
             <h3 className="text-xl font-bold text-gray-800 mb-4 border-l-4 border-gray-300 pl-3">
                {isInterview ? '面試過程與心得' : '工作內容與心得'}
             </h3>
             <div className="text-gray-700 leading-relaxed whitespace-pre-wrap p-8 bg-gray-50/50 rounded-2xl border border-gray-100 text-lg">
                {isInterview ? post.interviewExperience : post.workContent}
             </div>
          </div>

          {/* 建議區塊 */}
          {post.advice && (
             <div className="prose max-w-none">
                <h3 className="text-xl font-bold text-gray-800 mb-4 border-l-4 border-yellow-400 pl-3">
                    給{isInterview ? '求職者' : '新人'}的建議
                </h3>
                <div className="text-gray-700 leading-relaxed whitespace-pre-wrap p-8 bg-yellow-50 rounded-2xl border border-yellow-100 text-lg shadow-sm">
                   {post.advice}
                </div>
             </div>
          )}
          
          <div className="pt-8 text-center border-t border-gray-100 mt-12">
            <button onClick={() => navigate(-1)} className="px-8 py-3 bg-white border border-gray-300 text-gray-600 rounded-xl font-bold hover:bg-gray-50 transition-all">
                ← 返回列表
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}