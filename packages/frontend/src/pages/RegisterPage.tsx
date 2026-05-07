import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api';
import { FiBriefcase, FiClock, FiLock, FiMail, FiUser } from 'react-icons/fi';
import { useToast } from '../components/ui/Toast';
import { getApiErrorMessage } from '../lib/apiError';
import { T } from '../constants/strings';

export default function RegisterPage() {
  const navigate = useNavigate();
  const toast = useToast();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    nickname: '',
    jobTitle: '', // 修正欄位名稱以符合後端 (原 currentJobTitle 可能是指職稱)
    // 初始化為空字串，而不是 0，避免顯示 confusing 的預設值
    yearsOfExperience: '', // 總年資
    currentJobTenure: '', // 現職年資
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // 轉換數值並呼叫註冊 API
      const res = await api.post('/users', {
        ...formData,
        yearsOfExperience: Number(formData.yearsOfExperience) || 0,
        currentJobTenure: Number(formData.currentJobTenure) || 0,
      });

      if (res.status === 201 || res.status === 200) {
        toast.success(T.auth.register.successToast);
        navigate('/login');
      }
    } catch (err) {
      setError(getApiErrorMessage(err, T.auth.register.defaultError));
    } finally {
      setLoading(false);
    }
  };

  // 共用的輸入框樣式類別
  const inputWrapperClass = 'relative flex items-center';
  const inputIconClass = 'absolute left-3 text-gray-400';
  const inputFieldClass =
    'w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition-all';
  const labelClass = 'block text-sm font-bold text-gray-700 mb-1.5 ml-1';

  return (
    <div className="min-h-[calc(100vh-64px)] flex items-center justify-center bg-gray-100 px-4 py-12">
      <div className="bg-white p-8 md:p-10 rounded-3xl shadow-2xl w-full max-w-md border border-white/50 backdrop-blur-sm relative overflow-hidden">
        {/* 背景裝飾 */}
        <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-indigo-500 to-purple-500"></div>

        <h2 className="text-3xl font-black text-center text-gray-800 mb-8 tracking-tight">
          {T.auth.register.title}
        </h2>

        {/* 錯誤訊息顯示區 */}
        {error && (
          <div className="bg-red-100 text-red-700 p-3 rounded-xl mb-6 text-center text-sm font-bold border border-red-200 shadow-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Email */}
          <div>
            <label htmlFor="email" className={labelClass}>
              Email (帳號)
            </label>
            <div className={inputWrapperClass}>
              <FiMail className={inputIconClass} size={20} />
              <input
                id="email"
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="name@example.com"
                className={inputFieldClass}
                required
              />
            </div>
          </div>

          {/* 密碼 */}
          <div>
            <label htmlFor="password" className={labelClass}>
              密碼
            </label>
            <div className={inputWrapperClass}>
              <FiLock className={inputIconClass} size={20} />
              <input
                id="password"
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="至少 6 位數密碼"
                className={inputFieldClass}
                required
              />
            </div>
          </div>

          {/* 暱稱 */}
          <div>
            <label htmlFor="nickname" className={labelClass}>
              暱稱
            </label>
            <div className={inputWrapperClass}>
              <FiUser className={inputIconClass} size={20} />
              <input
                id="nickname"
                type="text"
                name="nickname"
                value={formData.nickname}
                onChange={handleChange}
                placeholder="您在平台上的顯示名稱"
                className={inputFieldClass}
                required
              />
            </div>
          </div>

          {/* 現職職稱 */}
          <div>
            <label htmlFor="jobTitle" className={labelClass}>
              現職職稱 <span className="text-gray-400 font-normal">(選填)</span>
            </label>
            <div className={inputWrapperClass}>
              <FiBriefcase className={inputIconClass} size={20} />
              <input
                id="jobTitle"
                type="text"
                name="jobTitle"
                value={formData.jobTitle}
                onChange={handleChange}
                placeholder="例如：前端工程師"
                className={inputFieldClass}
              />
            </div>
          </div>

          {/* --- 年資區塊優化 --- */}
          <div className="bg-indigo-50/50 p-4 rounded-2xl border border-indigo-100/50">
            <div className="flex items-center gap-2 mb-3">
              <FiClock className="text-indigo-600" size={18} />
              <span className="text-sm font-bold text-gray-700">年資資訊</span>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {/* 總年資 */}
              <div>
                <label
                  htmlFor="yearsOfExperience"
                  className="block text-xs font-bold text-gray-600 mb-1"
                >
                  總年資
                </label>
                <input
                  id="yearsOfExperience"
                  type="number"
                  step="0.1" // 允許輸入小數點
                  name="yearsOfExperience"
                  value={formData.yearsOfExperience}
                  onChange={handleChange}
                  placeholder="如: 3.5"
                  className={`${inputFieldClass} pl-4 py-2 text-sm bg-white`} // 調整樣式以適應小區塊
                  min="0"
                />
              </div>

              {/* 現職年資 */}
              <div>
                <label
                  htmlFor="currentJobTenure"
                  className="block text-xs font-bold text-gray-600 mb-1"
                >
                  現職年資
                </label>
                <input
                  id="currentJobTenure"
                  type="number"
                  step="0.1" // 允許輸入小數點
                  name="currentJobTenure"
                  value={formData.currentJobTenure}
                  onChange={handleChange}
                  placeholder="如: 1.2"
                  className={`${inputFieldClass} pl-4 py-2 text-sm bg-white`} // 調整樣式以適應小區塊
                  min="0"
                />
              </div>
            </div>
            {/* ✅ 明確的輔助說明文字 ✅ */}
            <p className="text-xs text-indigo-600/80 mt-2 flex items-start gap-1">
              <span>💡</span>
              <span>
                小提醒：未滿一年請填寫小數點，例如：半年 = 0.5、一年半 = 1.5
              </span>
            </p>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 px-4 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-bold rounded-xl shadow-lg shadow-indigo-200 transition-all active:scale-[0.98] text-lg flex justify-center items-center"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <svg
                  className="animate-spin h-5 w-5 text-white"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  ></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  ></path>
                </svg>
                {T.auth.register.submitting}
              </span>
            ) : (
              T.auth.register.submit
            )}
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-gray-500">
          {T.auth.register.hasAccount}{' '}
          <Link
            to="/login"
            className="text-indigo-600 font-bold hover:underline"
          >
            {T.auth.register.loginCta}
          </Link>
        </div>
      </div>
    </div>
  );
}