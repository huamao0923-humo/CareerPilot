// Path: src/lib/api.ts (或 src/api.ts)
import axios from 'axios';

// ==========================================
// 1. 基礎設定與型別定義
// ==========================================

export interface CompanyListParams {
  page?: number;
  limit?: number;
  industry?: string;
  keyword?: string;
}

export interface Company {
  id: number;
  name: string;
  taxId: string;
  industry: string;
  capital: number;
  address: string;
  reviewCount: number;
}

export interface CompanyListResponse {
  data: Company[];
  meta: {
    total: number;
    page: number;
    lastPage: number;
    limit: number;
  };
}

// ==========================================
// 2. Axios 實體建立
// ==========================================

// 使用 VITE_ 環境變數
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// ==========================================
// 3. 攔截器 (自動處理 Token)
// ==========================================

api.interceptors.request.use(
  (config) => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('accessToken');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// 401：清除登入狀態並導向登入頁（不重複導向）
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error?.response?.status === 401 && typeof window !== 'undefined') {
      const onLoginPage = window.location.pathname.startsWith('/login');
      if (!onLoginPage) {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('user');
        window.location.assign('/login');
      }
    }
    return Promise.reject(error);
  },
);

// ==========================================
// 4. API 功能函式匯出
// ==========================================

export const getCompanies = async (params: CompanyListParams): Promise<CompanyListResponse> => {
  try {
    const finalParams = { ...params };
    if (finalParams.industry === '全部') {
      delete finalParams.industry;
    }

    const res = await api.get<CompanyListResponse>('/companies', {
      params: finalParams, 
    });

    return res.data;
  } catch (error) {
    console.error('取得公司列表失敗:', error);
    return { 
      data: [], 
      meta: { total: 0, page: 1, lastPage: 1, limit: 20 } 
    };
  }
};

// 🔥🔥🔥 關鍵修正：加入這行 default export 來相容舊程式碼 🔥🔥🔥
export default api;