import { useState } from 'react';

// --- 模擬數據：轉職路徑資料庫 ---
const CAREER_PATHS: Record<string, { target: string; percent: number; avgSalary: string; difficulty: '低' | '中' | '高' }[]> = {
  '行政專員': [
    { target: '人資專員 (HR)', percent: 45, avgSalary: '42k', difficulty: '中' },
    { target: '專案助理 (PM Assistant)', percent: 25, avgSalary: '45k', difficulty: '中' },
    { target: '業務助理', percent: 20, avgSalary: '40k', difficulty: '低' },
    { target: '採購人員', percent: 10, avgSalary: '43k', difficulty: '高' },
  ],
  '軟體工程師': [
    { target: '資深工程師', percent: 60, avgSalary: '95k', difficulty: '中' },
    { target: '系統架構師 (Architect)', percent: 15, avgSalary: '120k', difficulty: '高' },
    { target: '工程經理 (EM)', percent: 10, avgSalary: '110k', difficulty: '高' },
    { target: '技術專案經理 (TPM)', percent: 15, avgSalary: '85k', difficulty: '中' },
  ],
  '行銷專員': [
    { target: '數位行銷經理', percent: 40, avgSalary: '65k', difficulty: '高' },
    { target: '品牌公關', percent: 30, avgSalary: '55k', difficulty: '中' },
    { target: '產品行銷 (PMM)', percent: 20, avgSalary: '70k', difficulty: '高' },
    { target: '內容經營', percent: 10, avgSalary: '48k', difficulty: '低' },
  ],
  '業務人員': [
    { target: '資深業務', percent: 50, avgSalary: '80k+', difficulty: '中' },
    { target: '業務經理 (BD)', percent: 30, avgSalary: '100k', difficulty: '高' },
    { target: '客戶成功經理 (CSM)', percent: 20, avgSalary: '55k', difficulty: '中' },
  ],
};

export default function StrategyPage() {
  // --- State: Offer 計算機 ---
  const [offerA, setOfferA] = useState({ name: '公司 A', salary: 45000, commute: 40, wlb: 3, growth: 3 });
  const [offerB, setOfferB] = useState({ name: '公司 B', salary: 52000, commute: 60, wlb: 2, growth: 4 });
  const [winner, setWinner] = useState<string | null>(null);

  // --- State: 職涯路徑 ---
  const [selectedRole, setSelectedRole] = useState('行政專員');

  // 計算邏輯
  const calculateWinner = () => {
    const scoreA = (offerA.salary / 1000) * 1.5 - (offerA.commute / 5) + (offerA.wlb * 5) + (offerA.growth * 5);
    const scoreB = (offerB.salary / 1000) * 1.5 - (offerB.commute / 5) + (offerB.wlb * 5) + (offerB.growth * 5);

    if (scoreA > scoreB) setWinner('A');
    else if (scoreB > scoreA) setWinner('B');
    else setWinner('Tie');
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-24">
      
      {/* --- 🌟 Hero Section --- */}
      <div className="bg-gray-900 text-white py-16 relative overflow-hidden">
        <div className="absolute inset-0 opacity-20 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
        <div className="max-w-6xl mx-auto px-4 relative z-10 text-center">
           <span className="text-emerald-400 font-bold tracking-widest text-xs uppercase mb-2 block animate-pulse">Strategy Room</span>
           <h1 className="text-3xl md:text-5xl font-black mb-6 tracking-tight">求職戰情室</h1>
           <p className="text-gray-400 max-w-2xl mx-auto text-sm md:text-base">
             不僅幫你比較眼前的 Offer，更用大數據預測你的未來路徑。<br/>
             理性決策，感性生活。
           </p>
        </div>
      </div>

      {/* --- Content Section --- */}
      <div className="max-w-6xl mx-auto px-4 mt-8 relative z-20 space-y-16">

        {/* --- 🌟 1. Offer 決策矩陣 (短期決策) --- */}
        <div className="bg-white rounded-[40px] shadow-2xl border border-gray-100 p-8 md:p-12">
          <div className="flex flex-col md:flex-row justify-between items-center mb-10">
            <div>
               <h2 className="text-2xl font-black text-gray-800 flex items-center gap-2">
                 <span>⚖️</span> Offer 決策矩陣
               </h2>
               <p className="text-gray-500 text-sm mt-2">輸入兩份工作的條件，系統透過加權演算法幫你算出誰 CP 值更高</p>
            </div>
            <button 
              onClick={calculateWinner}
              className="mt-4 md:mt-0 bg-indigo-600 text-white px-8 py-3 rounded-xl font-black shadow-lg hover:bg-indigo-700 transition active:scale-95"
            >
              開始計算
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 relative">
            
            {/* VS Badge */}
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 bg-gray-900 text-white rounded-full hidden md:flex items-center justify-center font-black z-10 border-4 border-white shadow-lg">
              VS
            </div>

            {/* 公司 A */}
            <div className={`p-6 rounded-3xl border-2 transition-all ${winner === 'A' ? 'border-indigo-500 bg-indigo-50/50 shadow-xl scale-[1.02]' : 'border-gray-100 bg-gray-50'}`}>
              <div className="mb-4 flex justify-between items-center">
                 <input 
                   value={offerA.name} 
                   onChange={e => setOfferA({...offerA, name: e.target.value})}
                   className="bg-transparent font-black text-xl text-gray-800 w-full outline-none focus:border-b-2 border-indigo-300 placeholder-gray-400"
                   placeholder="公司 A 名稱"
                 />
                 {winner === 'A' && <span className="bg-indigo-600 text-white text-xs px-2 py-1 rounded font-bold">WINNER</span>}
              </div>
              <div className="space-y-4">
                <div>
                   <label className="text-xs font-bold text-gray-500 uppercase block mb-1">月薪 (NTD)</label>
                   <input type="number" value={offerA.salary} onChange={e => setOfferA({...offerA, salary: Number(e.target.value)})} className="w-full p-3 rounded-xl border border-gray-200 focus:border-indigo-500 outline-none font-bold text-lg" />
                </div>
                <div>
                   <label className="text-xs font-bold text-gray-500 uppercase block mb-1">單趟通勤 (分鐘)</label>
                   <input type="number" value={offerA.commute} onChange={e => setOfferA({...offerA, commute: Number(e.target.value)})} className="w-full p-3 rounded-xl border border-gray-200 focus:border-indigo-500 outline-none" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                   <div>
                     <label className="text-xs font-bold text-gray-500 uppercase block mb-1">生活平衡 (1-5)</label>
                     <select value={offerA.wlb} onChange={e => setOfferA({...offerA, wlb: Number(e.target.value)})} className="w-full p-3 rounded-xl border border-gray-200 outline-none">
                       {[1,2,3,4,5].map(n => <option key={n} value={n}>{n} 分</option>)}
                     </select>
                   </div>
                   <div>
                     <label className="text-xs font-bold text-gray-500 uppercase block mb-1">未來成長 (1-5)</label>
                     <select value={offerA.growth} onChange={e => setOfferA({...offerA, growth: Number(e.target.value)})} className="w-full p-3 rounded-xl border border-gray-200 outline-none">
                       {[1,2,3,4,5].map(n => <option key={n} value={n}>{n} 分</option>)}
                     </select>
                   </div>
                </div>
              </div>
            </div>

            {/* 公司 B */}
            <div className={`p-6 rounded-3xl border-2 transition-all ${winner === 'B' ? 'border-emerald-500 bg-emerald-50/50 shadow-xl scale-[1.02]' : 'border-gray-100 bg-gray-50'}`}>
              <div className="mb-4 flex justify-between items-center">
                 <input 
                   value={offerB.name} 
                   onChange={e => setOfferB({...offerB, name: e.target.value})}
                   className="bg-transparent font-black text-xl text-gray-800 w-full outline-none focus:border-b-2 border-emerald-300 placeholder-gray-400"
                   placeholder="公司 B 名稱"
                 />
                 {winner === 'B' && <span className="bg-emerald-600 text-white text-xs px-2 py-1 rounded font-bold">WINNER</span>}
              </div>
              <div className="space-y-4">
                <div>
                   <label className="text-xs font-bold text-gray-500 uppercase block mb-1">月薪 (NTD)</label>
                   <input type="number" value={offerB.salary} onChange={e => setOfferB({...offerB, salary: Number(e.target.value)})} className="w-full p-3 rounded-xl border border-gray-200 focus:border-emerald-500 outline-none font-bold text-lg" />
                </div>
                <div>
                   <label className="text-xs font-bold text-gray-500 uppercase block mb-1">單趟通勤 (分鐘)</label>
                   <input type="number" value={offerB.commute} onChange={e => setOfferB({...offerB, commute: Number(e.target.value)})} className="w-full p-3 rounded-xl border border-gray-200 focus:border-emerald-500 outline-none" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                   <div>
                     <label className="text-xs font-bold text-gray-500 uppercase block mb-1">生活平衡 (1-5)</label>
                     <select value={offerB.wlb} onChange={e => setOfferB({...offerB, wlb: Number(e.target.value)})} className="w-full p-3 rounded-xl border border-gray-200 outline-none">
                       {[1,2,3,4,5].map(n => <option key={n} value={n}>{n} 分</option>)}
                     </select>
                   </div>
                   <div>
                     <label className="text-xs font-bold text-gray-500 uppercase block mb-1">未來成長 (1-5)</label>
                     <select value={offerB.growth} onChange={e => setOfferB({...offerB, growth: Number(e.target.value)})} className="w-full p-3 rounded-xl border border-gray-200 outline-none">
                       {[1,2,3,4,5].map(n => <option key={n} value={n}>{n} 分</option>)}
                     </select>
                   </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* --- 🌟 2. 職涯導航地圖 (長期規劃) --- */}
        <div className="bg-white rounded-[40px] shadow-2xl border border-gray-100 p-8 md:p-12 overflow-hidden relative">
          <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-50 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none"></div>

          <div className="mb-10 relative z-10">
             <h2 className="text-2xl font-black text-gray-800 flex items-center gap-2">
               <span>🗺️</span> 轉職路徑導航
             </h2>
             <p className="text-gray-500 text-sm mt-2">迷惘了嗎？看看別人從「{selectedRole}」出發，後來都去了哪裡</p>
          </div>

          <div className="flex flex-col md:flex-row gap-12 items-start relative z-10">
             {/* 左側：起點選擇 */}
             <div className="w-full md:w-1/3 bg-gray-50 p-6 rounded-3xl border border-gray-200">
                <label className="text-xs font-bold text-gray-400 uppercase mb-4 block">1. 選擇你的目前起點</label>
                <div className="space-y-2">
                  {Object.keys(CAREER_PATHS).map(role => (
                    <button
                      key={role}
                      onClick={() => setSelectedRole(role)}
                      className={`w-full text-left px-5 py-4 rounded-xl font-bold transition-all flex justify-between items-center ${
                        selectedRole === role 
                        ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200 scale-105' 
                        : 'bg-white text-gray-600 hover:bg-gray-100'
                      }`}
                    >
                      {role}
                      {selectedRole === role && <span>👉</span>}
                    </button>
                  ))}
                </div>
                <div className="mt-8 p-4 bg-yellow-50 rounded-xl border border-yellow-100">
                   <p className="text-yellow-800 text-xs font-bold leading-relaxed">
                     💡 小提示：此數據來自全台 2000+ 份真實履歷的大數據分析模擬。
                   </p>
                </div>
             </div>

             {/* 右側：視覺化路徑 */}
             <div className="w-full md:w-2/3">
                <label className="text-xs font-bold text-gray-400 uppercase mb-4 block">2. 未來可能的發展路徑</label>
                
                <div className="relative pl-8 border-l-2 border-dashed border-gray-300 space-y-8">
                   {CAREER_PATHS[selectedRole].map((path, idx) => (
                     <div key={idx} className="relative group">
                        {/* 連接線圓點 */}
                        <div className="absolute -left-[39px] top-1/2 -translate-y-1/2 w-5 h-5 rounded-full border-4 border-white bg-indigo-400 group-hover:bg-indigo-600 group-hover:scale-125 transition-all shadow-sm"></div>
                        
                        {/* 路徑卡片 */}
                        <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm hover:shadow-xl hover:border-indigo-100 transition-all cursor-default flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                           <div>
                             <div className="flex items-center gap-2 mb-1">
                               <h4 className="font-black text-lg text-gray-800">{path.target}</h4>
                               <span className={`text-[10px] px-2 py-0.5 rounded text-white font-bold ${
                                 path.difficulty === '高' ? 'bg-red-400' : path.difficulty === '中' ? 'bg-orange-400' : 'bg-emerald-400'
                               }`}>
                                 難度: {path.difficulty}
                               </span>
                             </div>
                             <p className="text-sm text-gray-500">平均年薪預估: <span className="font-bold text-indigo-600">{path.avgSalary}</span></p>
                           </div>

                           <div className="flex items-center gap-4">
                             <div className="text-right">
                               <p className="text-2xl font-black text-gray-300 group-hover:text-indigo-600 transition">{path.percent}%</p>
                               <p className="text-[10px] text-gray-400">轉換率</p>
                             </div>
                             {/* 進度條 */}
                             <div className="w-24 h-2 bg-gray-100 rounded-full overflow-hidden hidden sm:block">
                                 <div className="h-full bg-indigo-500" style={{width: `${path.percent}%`}}></div>
                             </div>
                           </div>
                        </div>
                     </div>
                   ))}
                </div>
             </div>
          </div>
        </div>

      </div>
    </div>
  );
}