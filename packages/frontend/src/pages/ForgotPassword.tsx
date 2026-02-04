// src/pages/ForgotPassword.tsx
import { useState } from 'react';
import api from '../api'; // 👈 1. 引入我們剛設定好的 api 工具 (axios)

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(''); // 清空舊訊息

    try {
      // 🚀 2. 修改重點：移除原本冗長的 fetch，改用 api.post
      // 不需要再寫完整的 https://...，因為 api.ts 會自動幫你拼網址
      const res = await api.post('/auth/forgot-password', { email });
      
      // Axios 回傳的資料在 res.data 裡
      setMessage(res.data.message || '重設信件已寄出');
    } catch (error: any) {
      console.error('發送失敗', error);
      // 🚀 3. 錯誤處理：Axios 的錯誤訊息通常藏在 error.response.data 裡
      const errorMsg = error.response?.data?.message || '連線失敗，請稍後再試';
      setMessage(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto mt-10 p-6 bg-white border rounded-lg shadow-sm">
      <h1 className="text-2xl font-bold mb-4">忘記密碼</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="email"
          required
          placeholder="請輸入註冊的 Email"
          className="w-full p-2 border rounded"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <button
          disabled={loading}
          className="w-full bg-blue-600 text-white p-2 rounded disabled:bg-gray-400 hover:bg-blue-700 transition"
        >
          {loading ? '傳送中...' : '發送重設信件'}
        </button>
      </form>
      {/* 根據訊息內容顯示不同顏色 (成功藍色/失敗紅色) */}
      {message && (
        <p className={`mt-4 text-center ${message.includes('失敗') ? 'text-red-600' : 'text-blue-600'}`}>
          {message}
        </p>
      )}
    </div>
  );
}