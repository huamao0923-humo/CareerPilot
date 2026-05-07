// Path: src/pages/PostPage.tsx
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import Modal from '../components/ui/Modal';
import { useToast } from '../components/ui/Toast';
import { getApiErrorMessage } from '../lib/apiError';

// ----------------------------------------------------
// 1. 定義常數與對照表
// ----------------------------------------------------
const PostType = {
  INTERVIEW: 'INTERVIEW',
  WORK: 'WORK'
} as const;

const SalaryUnit = {
  MONTHLY: 'MONTHLY',
  ANNUAL: 'ANNUAL',
  HOUR: 'HOUR',
  MONTH_COUNT: 'MONTH_COUNT',
  TWD_AMOUNT: 'TWD_AMOUNT'
} as const;

// 面試狀態對照表
const InterviewStatusMap: Record<string, { label: string; color: string }> = {
  'PASSED': { label: '通過', color: 'bg-green-100 text-green-700' },
  'FAILED': { label: '未通過', color: 'bg-gray-100 text-gray-600' },
  'OFFER_RECEIVED': { label: '收到 Offer', color: 'bg-blue-100 text-blue-700' },
  'WAITING': { label: '等待中', color: 'bg-yellow-100 text-yellow-700' },
  // 相容舊資料
  'PASS': { label: '通過', color: 'bg-green-100 text-green-700' },
  'FAIL': { label: '未通過', color: 'bg-gray-100 text-gray-600' },
  'OFFER': { label: '收到 Offer', color: 'bg-blue-100 text-blue-700' },
};

// ----------------------------------------------------
// 2. 定義介面
// ----------------------------------------------------
interface PostData {
  id: number;
  type: typeof PostType[keyof typeof PostType];
  
  // ✅ 確保包含公司 ID 資訊
  company: {
      id: number; 
      name: string;
      taxId: string;
  };

  city: string;
  department: string;
  
  // 面試專用
  jobTitle?: string;       
  interviewDate?: string;  
  interviewStatus?: string; 

  // 職場專用
  startDate?: string;          
  departmentSize?: string;     
  workYearsAtCompany?: number; 
  totalWorkYears?: number;     

  // 薪資結構
  salary: number;
  salaryUnit: keyof typeof SalaryUnit;
  bonusAmount?: number;
  bonusUnit?: keyof typeof SalaryUnit;
  yearEndBonusAmount?: number;
  yearEndBonusUnit?: keyof typeof SalaryUnit;

  // 評分
  environmentRating: number;
  hrRating?: number;
  interviewContentRating?: number;
  replyEfficiencyRating?: number;
  workloadRating?: number;
  overtimeRating?: number;
  teamAtmosphereRating?: number;
  managerStyleRating?: number;

  // 內容
  jobDescription?: string;
  interviewExperience?: string;
  workContent?: string;
  advice?: string;
  
  createdAt: string;
  user: { nickname: string; jobTitle?: string };
  
  _isUnlocked?: boolean; 
}

// ----------------------------------------------------
// 3. 評分設定檔
// ----------------------------------------------------
const ratingConfig = {
  environmentRating: { label: "🏢 環境評分", min: "環境差", max: "環境優" },
  hrRating: { label: "🧘 人資態度", min: "惡劣", max: "親切" },
  interviewContentRating: { label: "📝 面試官專業度", min: "隨便", max: "專業" },
  replyEfficiencyRating: { label: "⚡ 回復效率", min: "慢", max: "快" },
  workloadRating: { label: "💪 工作負荷", min: "過勞", max: "輕鬆" },
  overtimeRating: { label: "⏰ 加班頻率", min: "常加班", max: "準時" }, 
  teamAtmosphereRating: { label: "😊 部門氣氛", min: "內鬥", max: "融洽" },
  managerStyleRating: { label: "🦁 主管風格", min: "PUA", max: "開明" },
};

// ----------------------------------------------------
// 4. 主元件
// ----------------------------------------------------
export default function PostPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { isAuthenticated, refreshProfile } = useAuth();

  const [post, setPost] = useState<PostData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [unlocking, setUnlocking] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const toast = useToast();

  useEffect(() => {
    const fetchPost = async () => {
      try {
        // axios interceptor 已自動帶 token
        const res = await api.get(`/posts/${id}`);
        setPost(res.data);
      } catch (err: any) {
        if (err.response?.status === 404) {
           setError('找不到此文章');
        } else {
           setError(getApiErrorMessage(err, '載入失敗，請稍後再試'));
        }
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchPost();
  }, [id]);

  // ✅ 跳轉到公司頁面的函式
  const goToCompany = () => {
    if (post?.company?.id) {
        navigate(`/companies/${post.company.id}`);
    } else {
        console.warn('無法導航：公司 ID 不存在');
    }
  };

  const handleUnlockClick = () => {
    if (!isAuthenticated) {
      toast.info('請先登入');
      navigate('/login');
      return;
    }
    setConfirmOpen(true);
  };

  const performUnlock = async () => {
    setUnlocking(true);
    try {
      const res = await api.get(`/posts/${id}?unlock=true`);
      setPost(res.data);
      toast.success('解鎖成功！');
      if (refreshProfile) {
        await refreshProfile();
      }
    } catch (err) {
      toast.error(getApiErrorMessage(err, '解鎖失敗，可能是餘額不足'));
    } finally {
      setUnlocking(false);
    }
  };

  const formatSalary = (amount: number, unit: any) => {
    const val = amount ? amount.toLocaleString() : '0';
    if (unit === 'MONTHLY') return `NT$ ${val} / 月`;
    if (unit === 'ANNUAL') return `NT$ ${val} / 年`;
    if (unit === 'HOUR') return `NT$ ${val} / 時`;
    return `NT$ ${val}`;
  };

  const formatBonus = (amount?: number, unit?: any) => {
    if (!amount) return <span className="text-gray-400">無</span>;
    if (unit === 'MONTH_COUNT') return <span>{amount} <span className="text-sm text-gray-500">個月</span></span>;
    return <span>NT$ {amount.toLocaleString()}</span>;
  };

  const getStatusBadge = (status?: string) => {
    if (!status) return null;
    const config = InterviewStatusMap[status] || { label: status, color: 'bg-gray-100 text-gray-600' };
    return <span className={`px-2 py-0.5 rounded text-sm font-bold ${config.color}`}>{config.label}</span>;
  };

  const RatingRow = ({ label, score, minText, maxText }: any) => {
    if (score === null || score === undefined) return null;
    const val = score;
    return (
      <div className="mb-6">
        <div className="flex justify-between mb-2 items-end">
          <span className="font-bold text-gray-700 text-base">{label}</span>
          <span className="font-black text-indigo-600 text-lg">{val} <span className="text-sm font-normal text-gray-500">/ 5</span></span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2.5 mb-2 overflow-hidden">
          <div 
            className={`h-full rounded-full transition-all duration-1000 ease-out ${val >= 4 ? 'bg-green-500' : val >= 3 ? 'bg-yellow-500' : 'bg-red-500'}`} 
            style={{ width: `${(val / 5) * 100}%` }}
          ></div>
        </div>
        <div className="flex justify-between text-xs text-gray-400">
          <span>{minText}</span>
          <span>{maxText}</span>
        </div>
      </div>
    );
  };

  if (loading) return <div className="p-20 text-center text-gray-500 text-xl">載入中...</div>;
  if (error && !post) return <div className="p-20 text-center text-red-500 font-bold text-xl">{error}</div>;
  if (!post) return null;

  const isInterview = post.type === PostType.INTERVIEW;
  const isLocked = !post._isUnlocked && post.interviewExperience === null && post.workContent === null;

  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-6 bg-gray-50 min-h-screen">
      
      {/* 1. 頂部標題卡片 */}
      <div className="bg-white shadow-sm rounded-2xl p-6 md:p-8 mb-6 border-l-8 border-indigo-600 relative overflow-hidden">
        <div className="mb-4 flex items-center gap-2 text-sm">
            <button onClick={() => navigate('/')} className="text-gray-400 hover:text-indigo-600 font-bold flex items-center gap-1 transition">
                ← 回首頁
            </button>
            <span className="text-gray-300">/</span>
            {/* ✅ 麵包屑導航加入跳轉 */}
            <button 
              onClick={goToCompany}
              className="text-gray-500 hover:text-indigo-600 font-medium transition-colors"
            >
                {post.company?.name || '未知公司'}
            </button>
        </div>
        
        <div className="relative z-10">
          <div className="flex flex-wrap items-center gap-3 mb-3">
             <span className={`px-3 py-1 rounded-full text-sm font-bold tracking-wide ${isInterview ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'}`}>
                {isInterview ? '🎤 面試心得' : '💼 職場分享'}
             </span>
             <span className="text-gray-400 text-sm">{new Date(post.createdAt).toLocaleDateString()} 發布</span>
          </div>

          {/* ✅ 修正重點：大標題加入公司名稱跳轉與樣式 */}
          <h1 
            onClick={goToCompany}
            className="text-3xl md:text-4xl font-black text-gray-900 mb-2 break-words cursor-pointer hover:text-indigo-600 hover:underline transition decoration-2 underline-offset-4"
            title="點擊查看該公司詳細評價"
          >
            {post.company?.name || '未知公司'}
          </h1>
          
          {post.company?.taxId && (
             <div className="text-xs text-gray-400 mb-4 bg-gray-100 inline-block px-2 py-0.5 rounded">
                統編：{post.company.taxId}
             </div>
          )}
          
          <div className="inline-flex flex-wrap items-center gap-4 text-gray-600 text-sm md:text-base bg-gray-50 p-3 rounded-lg w-full md:w-auto">
            <span className="flex items-center gap-1">📍 {post.city}</span>
            <span className="text-gray-300">|</span>
            <span className="flex items-center gap-1 font-bold">🏢 {post.department}</span>
            
            {isInterview && post.jobTitle && (
                <>
                    <span className="text-gray-300">|</span>
                    <span className="font-bold text-blue-600">💼 應徵：{post.jobTitle}</span>
                </>
            )}
            {!isInterview && post.departmentSize && (
                <>
                    <span className="text-gray-300">|</span>
                    <span>👥 {post.departmentSize}</span>
                </>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* === 左側：主要內容區 === */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* A. 關鍵資訊面板 */}
          <div className="bg-white shadow-sm rounded-2xl p-6 border border-gray-100">
             <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                ℹ️ {isInterview ? '面試情報' : '職涯情報'}
             </h2>
             <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                 {isInterview && (
                     <>
                        <div className="bg-gray-50 p-3 rounded-lg">
                            <span className="block text-xs text-gray-400 mb-1">面試結果</span>
                            <span className="font-bold">{getStatusBadge(post.interviewStatus) || '-'}</span>
                        </div>
                        <div className="bg-gray-50 p-3 rounded-lg">
                            <span className="block text-xs text-gray-400 mb-1">面試時間</span>
                            <span className="font-bold text-gray-800">{post.interviewDate || '未填寫'}</span>
                        </div>
                        <div className="col-span-2 md:col-span-2 bg-blue-50 p-3 rounded-lg border border-blue-100">
                            <span className="block text-xs text-blue-400 mb-1">應徵職務</span>
                            <span className="font-bold text-blue-800">{post.jobTitle || '-'}</span>
                        </div>
                     </>
                 )}

                 {!isInterview && (
                     <>
                        <div className="bg-gray-50 p-3 rounded-lg">
                            <span className="block text-xs text-gray-400 mb-1">到職時間</span>
                            <span className="font-bold text-gray-800">{post.startDate || '未填寫'}</span>
                        </div>
                        <div className="bg-gray-50 p-3 rounded-lg">
                            <span className="block text-xs text-gray-400 mb-1">現職年資</span>
                            <span className="font-bold text-green-600">{post.workYearsAtCompany ? `${post.workYearsAtCompany} 年` : '-'}</span>
                        </div>
                        <div className="bg-gray-50 p-3 rounded-lg">
                            <span className="block text-xs text-gray-400 mb-1">總年資</span>
                            <span className="font-bold text-gray-800">{post.totalWorkYears ? `${post.totalWorkYears} 年` : '-'}</span>
                        </div>
                        <div className="bg-gray-50 p-3 rounded-lg">
                            <span className="block text-xs text-gray-400 mb-1">部門人數</span>
                            <span className="font-bold text-gray-800">{post.departmentSize || '-'}</span>
                        </div>
                     </>
                 )}
             </div>
          </div>

          {/* B. 薪資結構 */}
          <div className="bg-white shadow-sm rounded-2xl p-6 border border-gray-100">
            <h2 className="text-lg font-bold text-gray-800 mb-6 flex items-center">
              <span className="bg-yellow-100 p-1.5 rounded-lg mr-2 text-xl">💰 薪資結構</span>
            </h2>
            <div className="mb-6 pb-6 border-b border-gray-100">
              <p className="text-xs text-gray-400 mb-1 font-bold uppercase tracking-wider">基本薪資</p>
              <p className="text-3xl font-black text-gray-900">{formatSalary(post.salary, post.salaryUnit)}</p>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-yellow-50 p-4 rounded-xl border border-yellow-100">
                <span className="block text-yellow-800 font-bold text-xs mb-1">🎁 獎金 (Bonus)</span>
                <span className="block text-xl font-bold text-gray-800">{formatBonus(post.bonusAmount, post.bonusUnit)}</span>
              </div>
              <div className="bg-orange-50 p-4 rounded-xl border border-orange-100">
                <span className="block text-orange-800 font-bold text-xs mb-1">🧧 年終 (Year-End)</span>
                <span className="block text-xl font-bold text-gray-800">{formatBonus(post.yearEndBonusAmount, post.yearEndBonusUnit)}</span>
              </div>
            </div>
          </div>

          {/* C. 文字內容 */}
          <div className="bg-white shadow-sm rounded-2xl p-8 min-h-[300px] border border-gray-100 relative">
            <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center">
              <span className="bg-indigo-100 p-1.5 rounded-lg mr-2 text-xl">📝</span> 
              {isInterview ? '面試過程與心得' : '工作內容與心得'}
            </h2>
            
            {isLocked ? (
               <div className="text-center py-16 bg-gray-50/50 rounded-xl border-2 border-dashed border-gray-200">
                  <div className="text-5xl mb-4 animate-bounce">🔒</div>
                  <h3 className="text-xl font-bold text-gray-800 mb-2">此內容需要解鎖</h3>
                  <p className="text-gray-500 mb-6 max-w-sm mx-auto">
                    支付 <span className="text-yellow-600 font-bold">10 T幣</span> 即可查看完整心得、詳細評分與前輩建議。
                  </p>
                  <button onClick={handleUnlockClick} disabled={unlocking} className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-bold py-3 px-8 rounded-full shadow-lg transition transform hover:scale-105 active:scale-95">
                    {unlocking ? '解鎖中...' : '立即解鎖 (10 T幣)'}
                  </button>
               </div>
            ) : (
               <div className="prose prose-lg max-w-none text-gray-700">
                  {isInterview ? (
                    <>
                      {post.jobDescription && (
                        <div className="mb-6 bg-blue-50 p-4 rounded-lg text-sm border-l-4 border-blue-400">
                           <h4 className="font-bold text-blue-800 mb-1">職缺描述</h4>
                           <p className="whitespace-pre-line break-words m-0">{post.jobDescription}</p>
                        </div>
                      )}
                      <div className="mb-8">
                         <h4 className="text-sm font-bold text-gray-400 uppercase mb-2">詳細過程</h4>
                         <p className="whitespace-pre-line break-words text-gray-800 leading-relaxed">{post.interviewExperience}</p>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="mb-8">
                        <h4 className="text-sm font-bold text-gray-400 uppercase mb-2">工作內容</h4>
                        <p className="whitespace-pre-line break-words text-gray-800 leading-relaxed">{post.workContent}</p>
                      </div>
                    </>
                  )}

                  {post.advice && (
                    <div className="bg-green-50 p-6 rounded-xl border-l-4 border-green-500 mt-8">
                       <h4 className="text-green-800 font-bold mb-2 flex items-center gap-2">
                           💡 給求職者的建議
                       </h4>
                       <p className="text-green-900 whitespace-pre-line break-words">{post.advice}</p>
                    </div>
                  )}
               </div>
            )}
          </div>
        </div>

        {/* === 右側：評分與作者 === */}
        <div className="space-y-6">
          
          {/* 詳細評分 */}
          <div className="bg-white shadow-sm rounded-2xl p-6 border border-gray-100">
            <h2 className="text-lg font-bold text-gray-800 mb-6 flex items-center">
              <span className="bg-purple-100 p-1.5 rounded-lg mr-2 text-xl">📊</span> 詳細評分
            </h2>
            <div className={isLocked ? "filter blur-sm select-none pointer-events-none opacity-50 transition-all duration-500" : "transition-all duration-500"}>
               <RatingRow label={ratingConfig.environmentRating.label} score={post.environmentRating} minText={ratingConfig.environmentRating.min} maxText={ratingConfig.environmentRating.max} />
               
               {isInterview ? (
                 <>
                   <RatingRow label={ratingConfig.hrRating.label} score={post.hrRating} minText={ratingConfig.hrRating.min} maxText={ratingConfig.hrRating.max} />
                   <RatingRow label={ratingConfig.interviewContentRating.label} score={post.interviewContentRating} minText={ratingConfig.interviewContentRating.min} maxText={ratingConfig.interviewContentRating.max} />
                   <RatingRow label={ratingConfig.replyEfficiencyRating.label} score={post.replyEfficiencyRating} minText={ratingConfig.replyEfficiencyRating.min} maxText={ratingConfig.replyEfficiencyRating.max} />
                 </>
               ) : (
                 <>
                   <RatingRow label={ratingConfig.workloadRating.label} score={post.workloadRating} minText={ratingConfig.workloadRating.min} maxText={ratingConfig.workloadRating.max} />
                   <RatingRow label={ratingConfig.overtimeRating.label} score={post.overtimeRating} minText={ratingConfig.overtimeRating.min} maxText={ratingConfig.overtimeRating.max} />
                   <RatingRow label={ratingConfig.teamAtmosphereRating.label} score={post.teamAtmosphereRating} minText={ratingConfig.teamAtmosphereRating.min} maxText={ratingConfig.teamAtmosphereRating.max} />
                   <RatingRow label={ratingConfig.managerStyleRating.label} score={post.managerStyleRating} minText={ratingConfig.managerStyleRating.min} maxText={ratingConfig.managerStyleRating.max} />
                 </>
               )}
            </div>
            {isLocked && <div className="text-center text-xs text-gray-400 mt-2">(解鎖後查看完整評分)</div>}
          </div>

          {/* 作者資訊 */}
          <div className="bg-white shadow-sm rounded-2xl p-6 border border-gray-100 sticky top-24">
            <h3 className="font-bold text-gray-400 text-xs uppercase mb-4">關於這篇文章</h3>
            <div className="flex items-center gap-3 mb-4">
                 <div className="w-12 h-12 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold text-lg border-2 border-white shadow-sm">
                    {post.user.nickname?.charAt(0).toUpperCase()}
                 </div>
                 <div>
                    <p className="font-bold text-gray-800">{post.user.nickname}</p>
                    <p className="text-xs text-gray-500">{post.user.jobTitle || '熱心職人'}</p>
                 </div>
            </div>
            <div className="space-y-3 text-sm text-gray-600 border-t border-gray-50 pt-4">
               <div className="flex justify-between">
                 <span>發布日期</span><span className="font-medium text-gray-900">{new Date(post.createdAt).toLocaleDateString()}</span>
               </div>
               {post.workYearsAtCompany ? (
                 <div className="flex justify-between">
                   <span>任職年資</span><span className="font-medium text-gray-900">{post.workYearsAtCompany} 年</span>
                 </div>
               ) : null}
            </div>
          </div>

        </div>
      </div>

      <Modal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="解鎖確認"
        message={"這篇文章目前是鎖定狀態。\n是否確定要花費 10 T幣進行解鎖？"}
        variant="confirm"
        confirmText="確定解鎖"
        cancelText="取消"
        onConfirm={performUnlock}
      />
    </div>
  );
}
