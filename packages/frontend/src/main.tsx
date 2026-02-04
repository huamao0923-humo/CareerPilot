// src/main.tsx
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.tsx'
import './index.css'

// 👇 1. 引入 UserProvider (注意路徑：因為檔案在 src 根目錄，所以是 ./UserContext)
import { UserProvider } from './UserContext.tsx' 

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    {/* 👇 2. 關鍵修正：一定要用 UserProvider 把 <App /> 包起來！ */}
    {/* 這樣 App 裡面的 Navbar 才能拿到資料 */}
    <UserProvider>
      <App />
    </UserProvider>
  </React.StrictMode>,
)