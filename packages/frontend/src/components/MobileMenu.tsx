import { Fragment } from 'react';
import { Dialog, Transition } from '@headlessui/react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

interface Props {
  open: boolean;
  onClose: () => void;
}

const NAV_LINKS = [
  { to: '/latest-news', label: '最新情報' },
  { to: '/companies', label: '公司檢索' },
  { to: '/salary-rank', label: '數據透視' },
  { to: '/strategy', label: '求職策略', hot: true },
];

export default function MobileMenu({ open, onClose }: Props) {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    onClose();
    navigate('/login');
  };

  const handleLinkClick = () => {
    onClose();
  };

  return (
    <Transition show={open} as={Fragment}>
      <Dialog as="div" className="relative z-[100] lg:hidden" onClose={onClose}>
        {/* 遮罩 */}
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-200"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-150"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-gray-900/40 backdrop-blur-sm" aria-hidden="true" />
        </Transition.Child>

        {/* Drawer 從右側滑入 */}
        <div className="fixed inset-y-0 right-0 flex max-w-full">
          <Transition.Child
            as={Fragment}
            enter="transform transition ease-out duration-300"
            enterFrom="translate-x-full"
            enterTo="translate-x-0"
            leave="transform transition ease-in duration-200"
            leaveFrom="translate-x-0"
            leaveTo="translate-x-full"
          >
            <Dialog.Panel className="w-screen max-w-xs bg-white shadow-xl flex flex-col">
              <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
                <Dialog.Title className="text-lg font-black text-gray-800">選單</Dialog.Title>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="關閉選單"
                  className="p-2 rounded-full hover:bg-gray-100 text-gray-500"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18 18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              {/* 用戶資訊區塊（已登入） */}
              {isAuthenticated && (
                <div className="px-5 py-4 bg-indigo-50/50 border-b border-indigo-100">
                  <Link to="/profile" onClick={handleLinkClick} className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 p-[2px]">
                      <div className="w-full h-full rounded-full bg-white flex items-center justify-center text-indigo-700 font-black">
                        {user?.nickname?.charAt(0).toUpperCase() || 'U'}
                      </div>
                    </div>
                    <div className="flex-1">
                      <div className="font-bold text-gray-800">{user?.nickname}</div>
                      <div className="text-xs text-gray-500">查看個人檔案</div>
                    </div>
                    <div className="flex items-center bg-yellow-50 border border-yellow-200 px-2.5 py-1 rounded-full">
                      <span className="text-sm mr-1">💰</span>
                      <span className="font-black text-yellow-700 text-sm">{user?.t_coins ?? 0}</span>
                    </div>
                  </Link>
                </div>
              )}

              {/* 主選單 */}
              <nav className="flex-1 px-3 py-3 space-y-1" aria-label="主選單">
                {NAV_LINKS.map((link) => (
                  <Link
                    key={link.to}
                    to={link.to}
                    onClick={handleLinkClick}
                    className="flex items-center justify-between px-4 py-3 rounded-xl text-gray-700 font-bold hover:bg-indigo-50 hover:text-indigo-600 transition"
                  >
                    <span>{link.label}</span>
                    {link.hot && (
                      <span className="bg-red-500 text-white text-[10px] px-2 py-0.5 rounded-full font-black">HOT</span>
                    )}
                  </Link>
                ))}
              </nav>

              {/* 底部按鈕 */}
              <div className="px-5 py-4 border-t border-gray-100 space-y-2">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    navigate('/create-post');
                  }}
                  className="w-full flex items-center justify-center gap-2 bg-gray-900 hover:bg-black text-white px-4 py-3 rounded-xl font-bold shadow-md"
                >
                  <span className="text-yellow-300">✨</span> 分享情報
                </button>

                {isAuthenticated ? (
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full px-4 py-3 rounded-xl text-red-600 font-bold border border-red-200 hover:bg-red-50 transition"
                  >
                    登出
                  </button>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    <Link
                      to="/login"
                      onClick={handleLinkClick}
                      className="px-4 py-3 rounded-xl text-center text-gray-700 font-bold border border-gray-200 hover:bg-gray-50"
                    >
                      登入
                    </Link>
                    <Link
                      to="/register"
                      onClick={handleLinkClick}
                      className="px-4 py-3 rounded-xl text-center text-white font-bold bg-indigo-600 hover:bg-indigo-700"
                    >
                      註冊
                    </Link>
                  </div>
                )}
              </div>
            </Dialog.Panel>
          </Transition.Child>
        </div>
      </Dialog>
    </Transition>
  );
}
