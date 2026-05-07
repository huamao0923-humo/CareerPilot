// src/components/Navbar.tsx
import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import MobileMenu from './MobileMenu';
import { T } from '../constants/strings';

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  /**
   * 🌟 樣式設定
   */
  const getLinkClass = (path: string) => {
    const isActive = location.pathname === path;
    const baseClass = "px-4 py-2 text-[1.05rem] font-bold transition-all duration-200 tracking-wide flex items-center gap-1";
    
    return isActive 
      ? `${baseClass} text-indigo-600 bg-indigo-50/80 rounded-xl` 
      : `${baseClass} text-gray-600 hover:text-indigo-600 hover:bg-gray-50 rounded-xl`;
  };

  return (
    <>
    <nav className="bg-white/90 backdrop-blur-md border-b border-gray-100 sticky top-0 z-50 transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          
          {/* --- 左側：品牌 Logo 與 導覽連結 --- */}
          <div className="flex items-center gap-6 lg:gap-10">
            <Link to="/" className="group flex items-center gap-2.5 flex-shrink-0">
              {/* Logo 圖標 */}
              <div className="w-9 h-9 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-lg flex items-center justify-center text-white font-black text-lg shadow-md group-hover:shadow-indigo-200 group-hover:scale-105 transition-all duration-300">
                {T.brand.logoBadge}
              </div>
              {/* Logo 文字（極小螢幕隱藏，僅留方塊 icon） */}
              <span className="hidden xs:inline sm:inline text-xl md:text-2xl font-black text-gray-800 tracking-tighter group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-indigo-600 group-hover:to-purple-600 transition-all">
                {T.brand.name}
              </span>
            </Link>
            
            {/* 🌟 桌面版中間導覽 */}
            <div className="hidden lg:flex items-center space-x-1">
              <Link to="/latest-news" className={getLinkClass('/latest-news')}>
                {T.nav.latestNews}
              </Link>
              <Link to="/companies" className={getLinkClass('/companies')}>
                {T.nav.companies}
              </Link>
              <Link to="/salary-rank" className={getLinkClass('/salary-rank')}>
                {T.nav.salaryRank}
              </Link>
              <Link to="/strategy" className={getLinkClass('/strategy')}>
                {T.nav.strategy}
                <span className="bg-red-500 text-white text-[9px] px-1.5 py-0.5 rounded-full shadow-sm">
                  HOT
                </span>
              </Link>
            </div>
          </div>

          {/* --- 右側：功能區 --- */}
          <div className="flex items-center gap-3 md:gap-4">

            {/* 分享情報按鈕（桌面） */}
            <button
              onClick={() => navigate('/create-post')}
              className="hidden sm:flex items-center gap-2 bg-gray-900 hover:bg-black text-white px-4 py-2 rounded-full font-bold text-sm shadow-md hover:shadow-lg transform hover:-translate-y-0.5 transition-all"
            >
              <span className="text-yellow-300">✨</span> {T.nav.share}
            </button>

            {/* 漢堡按鈕（行動裝置） */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label={T.nav.openMenu}
              className="lg:hidden p-2 rounded-lg text-gray-700 hover:bg-gray-100 transition"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-6 h-6">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
              </svg>
            </button>

            {isAuthenticated ? (
              <div className="flex items-center gap-2 md:gap-4">
                {/* 分隔線 */}
                <div className="h-6 w-px bg-gray-200 hidden md:block"></div>

                {/* 金幣顯示 */}
                <div className="flex items-center bg-yellow-50 border border-yellow-200 px-3 py-1.5 rounded-full shadow-sm">
                  <span className="text-base mr-1.5" aria-hidden="true">💰</span>
                  <span className="font-bold text-yellow-700 text-sm">{user?.t_coins}</span>
                </div>

                {/* 個人選單 */}
                <div className="flex items-center gap-1">
                  <Link to="/profile" className="flex items-center gap-2 group p-1 rounded-full hover:bg-gray-50 transition pr-3">
                    <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 p-[2px]">
                        <div className="w-full h-full rounded-full bg-white flex items-center justify-center text-indigo-700 font-black text-sm">
                          {user?.nickname?.charAt(0).toUpperCase() || 'U'}
                        </div>
                    </div>
                    <div className="hidden md:flex flex-col items-start leading-tight">
                        <span className="text-xs font-black text-gray-700 group-hover:text-indigo-600 transition">
                            {user?.nickname}
                        </span>
                        <span className="text-[10px] text-gray-400 font-bold">{T.nav.profile}</span>
                    </div>
                  </Link>

                  {/* 登出 */}
                  <button
                    onClick={handleLogout}
                    className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-full transition"
                    aria-label={T.nav.logout}
                    title={T.nav.logout}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15M12 9l-3 3m0 0l3 3m-3-3h12.75" />
                    </svg>
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link to="/login" className="text-sm font-black text-gray-500 hover:text-indigo-600 transition px-3">{T.nav.login}</Link>
                <Link to="/register" className="bg-indigo-600 text-white px-5 py-2 rounded-full font-black text-sm hover:bg-indigo-700 shadow-md transition">
                  {T.nav.register}
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
    <MobileMenu open={mobileMenuOpen} onClose={() => setMobileMenuOpen(false)} />
    </>
  );
}