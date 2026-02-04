// Path: src/context/AuthContext.tsx
import { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';

// 🔴 修正重點：路徑改為 '../lib/api' 以對應 src/lib/api.ts
import { api } from '../api';

// 定義使用者資料格式 (對應後端回傳的資料)
export interface User {
  id: number;
  email: string;
  nickname: string;
  t_coins: number;
  role?: string;

  // ✨ 後端 Entity 擴充欄位
  jobTitle?: string;
  companyName?: string;
  createdAt?: string; 

  // ✅ 新增這兩行來解決 ProfilePage 的型別錯誤
  yearsOfExperience?: number; // 總年資
  currentJobTenure?: number;  // 現職年資
}

// 定義 Context 提供的功能
interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (token: string, userData: User) => void;
  logout: () => void;
  
  // 1. 前端手動更新 (Partial update)
  updateUser: (updatedData: Partial<User>) => void;
  
  // 2. ✨✨✨ 從後端重新抓取最新資料 (用於扣款後更新餘額) ✨✨✨
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);

  // 初始化：重新整理時，從 localStorage 讀回使用者資料
  useEffect(() => {
    try {
      const storedUser = localStorage.getItem('user');
      const token = localStorage.getItem('accessToken');
      if (storedUser && token) {
        setUser(JSON.parse(storedUser) as User);
      }
    } catch (error) {
      console.error("解析使用者資料失敗", error);
      localStorage.removeItem('user');
    }
  }, []);

  const login = (token: string, userData: User) => {
    localStorage.setItem('accessToken', token);
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
  };

  const logout = () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('user');
    setUser(null);
  };

  // 功能 1: 前端手動合併更新 (不打 API，只更新狀態與 Storage)
  const updateUser = (updatedData: Partial<User>) => {
    setUser((prevUser) => {
      if (!prevUser) return null;
      
      const newUser = { ...prevUser, ...updatedData };
      localStorage.setItem('user', JSON.stringify(newUser));
      return newUser;
    });
  };

  // 功能 2: ✨ 從後端同步最新資料 (打 API)
  const refreshProfile = async () => {
    const token = localStorage.getItem('accessToken');
    if (!token) return;

    try {
      // 呼叫後端取得最新個資 (包含最新 T 幣)
      const res = await api.get('/auth/profile');
      const latestUserData = res.data;

      // 更新 State
      setUser(latestUserData);
      
      // 同步更新 LocalStorage，以免重新整理後又變回舊資料
      localStorage.setItem('user', JSON.stringify(latestUserData));
      
      console.log('使用者資料已同步，最新 T 幣:', latestUserData.t_coins);
    } catch (error) {
      console.error('同步使用者資料失敗', error);
      // 如果 Token 過期導致失敗，視情況可以選擇是否要登出
      // logout(); 
    }
  };

  return (
    <AuthContext.Provider value={{ 
      user, 
      isAuthenticated: !!user, 
      login, 
      logout, 
      updateUser, 
      refreshProfile // 匯出這個新功能
    }}>
      {children}
    </AuthContext.Provider>
  );
};

// 自訂 Hook
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};