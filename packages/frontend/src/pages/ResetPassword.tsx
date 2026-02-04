import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import api from '../api'; // 👈 1. 引入 api 工具

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get('token'); 

  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [status, setStatus] = useState({ type: '', message: '' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!token) {
      setStatus({ type: 'error', message: '無效的重設連結，缺少 Token。' });
    }
  }, [token]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // 前端先做簡單防呆
    if (newPass !== confirmPass) {
      return setStatus({ type: 'error', message: '兩次輸入的密碼不一致' });
    }

    setLoading(true);
    setStatus({ type: '', message: '' }); // 清除舊訊息

    try {
      // 🚀 2. 修改重點：改用 api.post，網址自動由環境變數決定
      await api.post('/auth/reset-password', { token, newPass });

      // 成功處理
      setStatus({ type: 'success', message: '密碼更新成功！3秒後跳轉至登入頁...' });
      
      // 3秒後自動導向登入頁
      setTimeout(() => navigate('/login'), 3000);

    } catch (error: any) {
      // 🚀 3. 錯誤處理：抓取後端回傳的具體錯誤 (如: Token 過期)
      const errorMsg = error.response?.data?.message || '重設失敗，連結可能已過期';
      setStatus({ type: 'error', message: errorMsg });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="max-w-md w-full bg-white rounded-xl shadow-lg p-8">
        <h1 className="text-2xl font-bold mb-6 text-center text-gray-800">設定新密碼</h1>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-gray-700 font-bold mb-2">新密碼</label>
            <input
              type="password"
              required
              placeholder="請輸入新密碼"
              className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
              value={newPass}
              onChange={(e) => setNewPass(e.target.value)}
            />
          </div>
          
          <div>
            <label className="block text-gray-700 font-bold mb-2">確認新密碼</label>
            <input
              type="password"
              required
              placeholder="再次輸入新密碼"
              className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
              value={confirmPass}
              onChange={(e) => setConfirmPass(e.target.value)}
            />
          </div>

          <button
            type="submit"
            disabled={loading || !token}
            className="w-full bg-green-600 text-white py-3 rounded-lg font-bold hover:bg-green-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? '更新中...' : '確認修改密碼'}
          </button>
        </form>

        {/* 狀態訊息顯示區塊 */}
        {status.message && (
          <div className={`mt-6 p-4 rounded-lg text-center font-bold ${
            status.type === 'success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
          }`}>
            {status.message}
          </div>
        )}
      </div>
    </div>
  );
}