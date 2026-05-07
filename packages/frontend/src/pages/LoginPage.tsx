import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import api from '../api';
import { FiMail, FiLock, FiArrowRight } from 'react-icons/fi';
import { getApiErrorMessage } from '../lib/apiError';
import { T } from '../constants/strings';

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const fromPath = (location.state as any)?.from?.pathname as string | undefined;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // ✅ 呼叫後端登入 API
      const res = await api.post('/auth/login', { email, password });

      const { accessToken, access_token, user } = res.data;
      // 相容性處理：確保能拿到 Token (無論後端回傳駝峰或小寫)
      const finalToken = accessToken || access_token;

      if (!finalToken) {
        throw new Error('登入失敗：未收到 Token');
      }

      // 執行登入 (更新 Context 狀態)
      // 這裡傳入的 user 物件結構需對應 AuthContext 的 User type
      login(finalToken, {
        id: user.id,
        email: user.email,
        nickname: user.nickname,
        t_coins: user.t_coins || user.tCoins || 0,
        role: user.role
      });

      navigate(fromPath ?? '/', { replace: true });

    } catch (err) {
      setError(getApiErrorMessage(err, T.auth.login.defaultError));
    } finally {
      setLoading(false);
    }
  };

  // --- 樣式定義 (與註冊頁面一致的亮色風格) ---
  const inputWrapperClass = "relative flex items-center";
  const inputIconClass = "absolute left-4 text-gray-400";
  // 亮色系輸入框樣式：淺灰背景、深色文字、紫色聚焦框
  const inputFieldClass = "w-full pl-12 pr-4 py-3.5 rounded-xl border border-gray-200 bg-gray-50 focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition-all text-gray-800 placeholder-gray-400";
  const labelClass = "block text-sm font-bold text-gray-700 mb-1.5 ml-1";

  return (
    // 外層背景改為淺灰色，padding 改為 py-12
    <div className="min-h-[calc(100vh-64px)] flex items-center justify-center bg-gray-50 px-4 py-12">

      {/* --- 登入卡片 (亮色風格) --- */}
      {/* 改為白底、加上陰影、移除玻璃擬態相關 class */}
      <div className="bg-white p-8 md:p-10 rounded-3xl shadow-2xl w-full max-w-md border border-gray-100 relative overflow-hidden">

        {/* ✨ 頂部紫色漸層裝飾條 (與註冊頁一致) ✨ */}
        <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-indigo-500 to-purple-500"></div>

        <div className="text-center mb-8 mt-2">
          {/* 文字顏色改為深色 */}
          <h2 className="text-3xl font-black text-gray-800 mb-2 tracking-tight">
            {T.auth.login.title} <span aria-hidden="true">👋</span>
          </h2>
          <p className="text-gray-500 text-sm font-medium">
            {T.auth.login.subtitle}
          </p>
        </div>

        {error && (
          // 錯誤訊息樣式微調為亮色系
          <div className="bg-red-50 border border-red-200 text-red-600 p-3 rounded-xl mb-6 text-center text-sm font-bold shadow-sm">
            ⚠️ {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">

          {/* Email */}
          <div>
            <label htmlFor="email" className={labelClass}>Email 信箱</label>
            <div className={inputWrapperClass}>
              <FiMail className={inputIconClass} size={20} />
              <input
                id="email"
                type="email"
                placeholder="name@company.com"
                className={inputFieldClass}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <div className="flex justify-between items-center mb-1">
              <label htmlFor="password" className={labelClass.replace('mb-1.5', '')}>密碼</label>
              <Link to="/forgot-password" className="text-xs text-indigo-600 hover:text-indigo-700 transition-colors font-bold hover:underline">
                {T.auth.login.forgotPassword}
              </Link>
            </div>
            <div className={inputWrapperClass}>
              <FiLock className={inputIconClass} size={20} />
              <input
                id="password"
                type="password"
                placeholder="••••••••"
                className={inputFieldClass}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </div>

          {/* 按鈕維持紫色系，但調整陰影使其在亮色背景更融合 */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-lg shadow-indigo-200 transition-all active:scale-[0.98] flex items-center justify-center gap-2 group disabled:opacity-70 disabled:cursor-not-allowed text-lg"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                {T.auth.login.submitting}
              </span>
            ) : (
              <>
                {T.auth.login.submit} <FiArrowRight className="group-hover:translate-x-1 transition-transform" />
              </>
            )}
          </button>
        </form>

        <div className="mt-8 text-center text-sm text-gray-500">
          {T.auth.login.noAccount}{' '}
          <Link to="/register" className="text-indigo-600 font-bold hover:text-indigo-800 transition-colors hover:underline">
            {T.auth.login.registerCta}
          </Link>
        </div>
      </div>
    </div>
  );
}