// Path: src/App.tsx
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './components/ui/Toast';
import RequireAuth from './components/RequireAuth';

import Navbar from './components/Navbar';
import HomePage from './pages/HomePage';
import LatestNewsPage from './pages/LatestNewsPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ProfilePage from './pages/ProfilePage';

// 舊的文章詳情頁 (如果之後不再使用可以移除)
import PostPage from './pages/PostPage'; 
// 🔥 新增：通用的文章詳細頁 (支援面試與職場)
import PostDetailPage from './pages/PostDetailPage';

import CreatePostPage from './pages/CreatePostPage';
import CompanyPage from './pages/CompanyPage';
import CompanyListPage from './pages/CompanyListPage';
import DataInsightsPage from './pages/DataInsightsPage';
import StrategyPage from './pages/StrategyPage';

// 忘記密碼與重設密碼頁面
import ForgotPasswordPage from './pages/ForgotPassword'; 
import ResetPasswordPage from './pages/ResetPassword';

function App() {
  return (
    <AuthProvider>
      <ToastProvider>
      <BrowserRouter>
        <div className="min-h-screen bg-gray-50">
          <Navbar />

          <Routes>
            {/* 首頁 */}
            <Route path="/" element={<HomePage />} />
            
            {/* 最新情報 */}
            <Route path="/latest-news" element={<LatestNewsPage />} />
            
            {/* 數據透視頁 */}
            <Route path="/salary-rank" element={<DataInsightsPage />} />
            
            {/* 求職策略頁面 */}
            <Route path="/strategy" element={<StrategyPage />} />

            {/* 公司詳情 (單數) */}
            <Route path="/company/:id" element={<CompanyPage />} />

            {/* 公司列表 (複數) */}
            <Route path="/companies" element={<CompanyListPage />} />
            
            {/* 舊的文章詳情路由 (保留以防有舊連結) */}
            <Route path="/posts/:id" element={<PostPage />} />

            {/* 文章詳細頁：用 prop 明確指定類型，不再依賴 pathname 判斷 */}
            <Route path="/interviews/:id" element={<PostDetailPage type="INTERVIEW" />} />
            <Route path="/work-shares/:id" element={<PostDetailPage type="WORK" />} />

            {/* 發布文章（需登入） */}
            <Route path="/create-post" element={<RequireAuth><CreatePostPage /></RequireAuth>} />
            
            {/* 會員登入與註冊 */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            
            {/* 忘記密碼與重設密碼 */}
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />

            {/* 會員個人資料（需登入） */}
            <Route path="/profile" element={<RequireAuth><ProfilePage /></RequireAuth>} />
            
            {/* 萬用路由 */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </BrowserRouter>
      </ToastProvider>
    </AuthProvider>
  );
}

export default App;