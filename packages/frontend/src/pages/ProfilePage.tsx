import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api';
import { useNavigate } from 'react-router-dom';
import { useToast } from '../components/ui/Toast';
import { getApiErrorMessage } from '../lib/apiError';
import { T } from '../constants/strings';

// 定義文章列表的類型
interface PostItemType {
  id: number;
  type: 'INTERVIEW' | 'WORK';
  salary: number;
  salaryUnit: string;
  interviewExperience?: string;
  workContent?: string;
  createdAt: string;
  company: { name: string };
  user?: { nickname: string };
}

export default function ProfilePage() {
  const { user, updateUser, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  // --- 狀態管理 ---
  const [formData, setFormData] = useState({
    nickname: '',
    jobTitle: '',
    companyName: '',
    yearsOfExperience: 0, // 新增：總年資
    currentJobTenure: 0   // 新增：現職年資
  });
  
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'MY_POSTS' | 'UNLOCKED'>('MY_POSTS');
  
  const [myPosts, setMyPosts] = useState<PostItemType[]>([]);
  const [unlockedPosts, setUnlockedPosts] = useState<PostItemType[]>([]);
  const [postsLoading, setPostsLoading] = useState(false);

  // 1. 初始化表單資料
  useEffect(() => {
    if (user) {
      setFormData({
        nickname: user.nickname || '',
        jobTitle: user.jobTitle || '',
        companyName: user.companyName || '',
        // 確保數值存在，預設為 0
        yearsOfExperience: user.yearsOfExperience || 0,
        currentJobTenure: user.currentJobTenure || 0
      });
    }
  }, [user]);

  // 2. 處理表單變動 (包含負數防呆)
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type } = e.target;
    
    // 針對數字欄位的特殊處理
    if (type === 'number') {
        const numValue = parseFloat(value);
        // 如果輸入小於 0，則強制設為 0 或不更新 (這裡選擇不更新，讓使用者無法輸入負號)
        if (numValue < 0) return;
    }

    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      // 確保傳送給後端的是數字型態
      const payload = {
          ...formData,
          yearsOfExperience: Number(formData.yearsOfExperience),
          currentJobTenure: Number(formData.currentJobTenure)
      };

      const res = await api.patch('/users/profile', payload);
      
      updateUser(res.data);
      setIsEditing(false);
      toast.success(T.profile.updateSuccess);
    } catch (err) {
      toast.error(getApiErrorMessage(err, T.profile.updateFailed));
    } finally {
      setLoading(false);
    }
  };

  // 3. 抓取文章列表資料
  useEffect(() => {
    if (!isAuthenticated) return;

    const fetchTabData = async () => {
      setPostsLoading(true);
      try {
        if (activeTab === 'MY_POSTS') {
           const res = await api.get('/users/my-posts');
           setMyPosts(res.data);
        } else {
           const res = await api.get('/users/unlocked-posts');
           setUnlockedPosts(res.data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setPostsLoading(false);
      }
    };

    fetchTabData();
  }, [activeTab, isAuthenticated]);

  // 4. 輔助元件：文章列表項目 UI
  const PostItem = ({ post }: { post: PostItemType }) => {
    const targetPath = post.type === 'INTERVIEW' ? `/interviews/${post.id}` : `/work-shares/${post.id}`;
    return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => navigate(targetPath)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          navigate(targetPath);
        }
      }}
      className="flex justify-between items-center p-4 border-b border-gray-100 hover:bg-gray-50 cursor-pointer transition"
    >
      <div className="flex-1 min-w-0 pr-4">
        <div className="flex items-center gap-2 mb-1 flex-wrap">
            <span className={`text-xs px-2 py-0.5 rounded font-bold whitespace-nowrap ${post.type === 'INTERVIEW' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'}`}>
                {post.type === 'INTERVIEW' ? '面試' : '職場'}
            </span>
            <span className="font-bold text-gray-800 break-words line-clamp-1">{post.company?.name}</span>
            {activeTab === 'UNLOCKED' && post.user && (
                <span className="text-xs text-gray-500 border-l pl-2 whitespace-nowrap">by {post.user.nickname}</span>
            )}
        </div>
        <p className="text-sm text-gray-500 line-clamp-1 break-all">
            {post.type === 'INTERVIEW' ? post.interviewExperience : post.workContent}
        </p>
        <p className="text-xs text-gray-400 mt-1">
            {new Date(post.createdAt).toLocaleDateString()}
        </p>
      </div>
      <div className="text-right whitespace-nowrap pl-2">
        <span className="text-indigo-600 font-bold text-sm block">
            ${Number(post.salary).toLocaleString()}
        </span>
      </div>
    </div>
    );
  };

  if (!isAuthenticated) return <div className="p-10 text-center">請先登入</div>;

  return (
    <div className="max-w-5xl mx-auto p-6 min-h-screen bg-gray-50">
      
      <div className="grid md:grid-cols-3 gap-6">
        {/* 🔹 左側：個人資料卡 */}
        <div className="md:col-span-1">
             <div className="bg-white rounded-2xl shadow-sm p-6 border border-gray-100 text-center relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-24 bg-gradient-to-r from-indigo-500 to-purple-500"></div>
                <div className="relative mt-12 mb-4">
                    <div className="w-24 h-24 mx-auto rounded-full bg-white p-1 shadow-md">
                        <div className="w-full h-full rounded-full bg-indigo-100 flex items-center justify-center text-3xl font-bold text-indigo-600">
                            {user?.nickname ? user.nickname.charAt(0).toUpperCase() : 'U'}
                        </div>
                    </div>
                </div>
                
                {/* 顯示模式 */}
                {!isEditing ? (
                    <>
                        <h2 className="text-xl font-bold text-gray-800 break-words">{user?.nickname}</h2>
                        <p className="text-gray-500 text-sm mb-4 break-all">{user?.email}</p>
                        
                        <div className="bg-amber-50 rounded-lg p-3 mb-6 border border-amber-100">
                            <p className="text-xs text-amber-600 font-bold mb-1">目前餘額</p>
                            <p className="text-2xl font-black text-amber-500 flex items-center justify-center gap-1">
                                💰 {user?.t_coins} <span className="text-sm">T幣</span>
                            </p>
                        </div>

                        {/* 詳細資料顯示區 */}
                        <div className="text-left space-y-3 mb-6 bg-gray-50 p-4 rounded-xl text-sm">
                            <div className="flex justify-between border-b border-gray-200 pb-2">
                                <span className="text-gray-500 font-bold">目前職稱</span>
                                <span className="text-gray-800 font-medium">{user?.jobTitle || '-'}</span>
                            </div>
                            <div className="flex justify-between border-b border-gray-200 pb-2">
                                <span className="text-gray-500 font-bold">目前公司</span>
                                <span className="text-gray-800 font-medium">{user?.companyName || '-'}</span>
                            </div>
                            <div className="flex justify-between border-b border-gray-200 pb-2">
                                <span className="text-gray-500 font-bold">總年資</span>
                                <span className="text-gray-800 font-medium">{user?.yearsOfExperience} 年</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-500 font-bold">現職年資</span>
                                <span className="text-gray-800 font-medium">{user?.currentJobTenure} 年</span>
                            </div>
                        </div>

                        <button onClick={() => setIsEditing(true)} className="w-full py-2 border border-gray-300 rounded-lg text-gray-600 hover:bg-gray-50 font-bold transition">⚙️ 編輯資料</button>
                    </>
                ) : (
                    // 編輯模式
                    <form onSubmit={handleSubmit} className="space-y-4 text-left">
                        <div>
                            <label className="text-xs font-bold text-gray-500 block mb-1">暱稱</label>
                            <input type="text" name="nickname" value={formData.nickname} onChange={handleChange} className="w-full p-2 border rounded bg-gray-50 focus:bg-white transition" required />
                        </div>
                        <div>
                            <label className="text-xs font-bold text-gray-500 block mb-1">目前職稱</label>
                            <input type="text" name="jobTitle" value={formData.jobTitle} onChange={handleChange} className="w-full p-2 border rounded bg-gray-50 focus:bg-white transition" placeholder="例如: 後端工程師" />
                        </div>
                        <div>
                            <label className="text-xs font-bold text-gray-500 block mb-1">目前公司</label>
                            <input type="text" name="companyName" value={formData.companyName} onChange={handleChange} className="w-full p-2 border rounded bg-gray-50 focus:bg-white transition" placeholder="例如: 台積電" />
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                            <div>
                                <label className="text-xs font-bold text-gray-500 block mb-1">總年資 (年)</label>
                                <input 
                                    type="number" 
                                    name="yearsOfExperience" 
                                    value={formData.yearsOfExperience} 
                                    onChange={handleChange} 
                                    className="w-full p-2 border rounded bg-gray-50 focus:bg-white transition" 
                                    step="0.1" 
                                    min="0"
                                    placeholder="ex: 5.5" 
                                />
                            </div>
                            <div>
                                <label className="text-xs font-bold text-gray-500 block mb-1">現職年資 (年)</label>
                                <input 
                                    type="number" 
                                    name="currentJobTenure" 
                                    value={formData.currentJobTenure} 
                                    onChange={handleChange} 
                                    className="w-full p-2 border rounded bg-gray-50 focus:bg-white transition" 
                                    step="0.1" 
                                    min="0"
                                    placeholder="ex: 1.5" 
                                />
                            </div>
                        </div>

                        <div className="flex gap-2 pt-2">
                            <button type="submit" disabled={loading} className="flex-1 py-2 bg-indigo-600 text-white rounded-lg font-bold hover:bg-indigo-700 shadow-sm transition">
                                {loading ? '儲存中...' : '儲存'}
                            </button>
                            <button type="button" onClick={() => setIsEditing(false)} className="flex-1 py-2 bg-white border border-gray-300 text-gray-600 rounded-lg font-bold hover:bg-gray-50 transition">
                                取消
                            </button>
                        </div>
                    </form>
                )}
            </div>
            
            <div className="mt-4 bg-white rounded-xl shadow-sm p-4 border border-gray-100 text-sm text-gray-500 text-center">
                <p>📅 加入時間: {new Date(user?.createdAt || Date.now()).toLocaleDateString()}</p>
            </div>
        </div>

        {/* 🔹 右側：功能分頁 */}
        <div className="md:col-span-2">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 min-h-[500px]">
                {/* Tabs */}
                <div className="flex border-b">
                    <button 
                        onClick={() => setActiveTab('MY_POSTS')}
                        className={`flex-1 py-4 text-center font-bold transition ${activeTab === 'MY_POSTS' ? 'text-indigo-600 border-b-2 border-indigo-600 bg-indigo-50' : 'text-gray-400 hover:bg-gray-50'}`}
                    >
                        📝 我發布的文章
                    </button>
                    <button 
                        onClick={() => setActiveTab('UNLOCKED')}
                        className={`flex-1 py-4 text-center font-bold transition ${activeTab === 'UNLOCKED' ? 'text-indigo-600 border-b-2 border-indigo-600 bg-indigo-50' : 'text-gray-400 hover:bg-gray-50'}`}
                    >
                        🔓 我解鎖的文章
                    </button>
                </div>

                {/* Tab Content */}
                <div className="p-0">
                    {postsLoading ? (
                        <div className="text-center py-20 text-gray-400">載入中...</div>
                    ) : (
                        <>
                            {activeTab === 'MY_POSTS' && (
                                myPosts.length > 0 ? (
                                    myPosts.map(post => <PostItem key={post.id} post={post} />)
                                ) : (
                                    <div className="text-center text-gray-400 py-20">
                                        <span className="text-4xl block mb-2">📭</span>
                                        <p>您尚未發布任何文章</p>
                                    </div>
                                )
                            )}

                            {activeTab === 'UNLOCKED' && (
                                unlockedPosts.length > 0 ? (
                                    unlockedPosts.map(post => <PostItem key={post.id} post={post} />)
                                ) : (
                                    <div className="text-center text-gray-400 py-20">
                                        <span className="text-4xl block mb-2">🔑</span>
                                        <p>您尚未解鎖任何文章</p>
                                    </div>
                                )
                            )}
                        </>
                    )}
                </div>
            </div>
        </div>

      </div>
    </div>
  );
}