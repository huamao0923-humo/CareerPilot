// Path: src/pages/CreatePostPage.tsx
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import CompanySearch from '../components/CompanySearch';
import Modal from '../components/ui/Modal';
import CharCounter from '../components/CreatePost/CharCounter';
import { CITIES } from '../constants/cities';
import { INDUSTRIES } from '../constants/industries';
import { getApiErrorMessage } from '../lib/apiError';

export default function CreatePostPage() {
  const navigate = useNavigate();
  const { isAuthenticated, updateUser } = useAuth();
  const cities = CITIES;
  const salaryUnits = [{ value: 'MONTHLY', label: '月薪' }, { value: 'ANNUAL', label: '年薪' }, { value: 'HOUR', label: '時薪' }];
  const bonusUnits = [{ value: 'MONTH_COUNT', label: '個月' }, { value: 'TWD_AMOUNT', label: '元' }];
  const departmentSizes = ['1~10人', '11~30人', '31~100人', '100~300人', '300人以上'];

  const [activeTab, setActiveTab] = useState<'INTERVIEW' | 'WORK'>('INTERVIEW');
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [modalConfig, setModalConfig] = useState({ 
    isOpen: false, 
    title: '', 
    message: '', 
    type: 'error', 
    newPostId: null as number | null 
  });

  const [isNewCompany, setIsNewCompany] = useState(false);
  const [isIndustryLocked, setIsIndustryLocked] = useState(false);
  
  const [salaryConfig, setSalaryConfig] = useState({ annualIncludesAll: true, bonusType: 'MONTH_COUNT' as any, yearEndType: 'MONTH_COUNT' as any });
  const [calculatedResults, setCalculatedResults] = useState({ totalAnnualSalary: 0, avgMonthlySalary: 0 });

  const [formData, setFormData] = useState({
    companyId: undefined as number | undefined,
    companyName: '',
    taxId: '',
    industry: '', 
    city: '台北市',
    department: '',
    interviewDate: '', 
    jobTitle: '',      
    startDate: '',     
    departmentSize: '1~10人',
    workYearsAtCompany: '',
    totalWorkYears: '',
    salary: 0,
    salaryUnit: 'MONTHLY',
    bonusAmount: '',
    bonusUnit: 'MONTH_COUNT',
    yearEndBonusAmount: '',
    yearEndBonusUnit: 'MONTH_COUNT',
    environmentRating: 3,
    hrRating: 3,
    interviewContentRating: 3,
    replyEfficiencyRating: 3,
    workloadRating: 3,
    overtimeRating: 3,
    teamAtmosphereRating: 3,
    managerStyleRating: 3,
    futureDevelopmentRating: 3,
    interviewStatus: 'PASSED',
    interviewExperience: '',
    workContent: '',
    advice: '',
  });

  useEffect(() => {
    let totalAnnual = 0;
    const baseSalary = Number(formData.salary) || 0;
    const bonusVal = Number(formData.bonusAmount) || 0;
    const yearEndVal = Number(formData.yearEndBonusAmount) || 0;
    if (formData.salaryUnit === 'ANNUAL') {
        totalAnnual = salaryConfig.annualIncludesAll ? baseSalary : baseSalary + bonusVal + yearEndVal;
    } else if (formData.salaryUnit === 'MONTHLY') {
        const bonusTotal = salaryConfig.bonusType === 'MONTH_COUNT' ? baseSalary * bonusVal : bonusVal;
        const yearEndTotal = salaryConfig.yearEndType === 'MONTH_COUNT' ? baseSalary * yearEndVal : yearEndVal;
        totalAnnual = (baseSalary * 12) + bonusTotal + yearEndTotal;
    } else { totalAnnual = baseSalary * 8 * 22 * 12; }
    setCalculatedResults({ totalAnnualSalary: totalAnnual, avgMonthlySalary: Math.round(totalAnnual / 12) });
  }, [formData.salary, formData.salaryUnit, formData.bonusAmount, formData.yearEndBonusAmount, salaryConfig]);

  const handleChange = (e: any) => {
    const { name, value } = e.target;
    if (name === 'taxId') {
        setFormData(prev => ({ ...prev, [name]: value.replace(/\D/g, '').slice(0, 8) }));
        return;
    }
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleCompanySelect = (company: any) => {
    setFormData(prev => ({ 
        ...prev, 
        companyName: company.name, 
        taxId: company.taxId, 
        companyId: company.id, 
        industry: company.industry || '' 
    }));
    setIsNewCompany(!company.id);
    
    // 如果公司已有產業資訊，則鎖定欄位
    if (company.industry) {
        setIsIndustryLocked(true);
    } else {
        setIsIndustryLocked(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) { navigate('/login'); return; }
    if (!formData.companyName || !formData.industry) { setModalConfig({ isOpen: true, title: '資料未填', message: '請填寫公司名稱與產業分類。', type: 'error', newPostId: null }); return; }

    if (activeTab === 'INTERVIEW' && formData.interviewExperience.length < 200) { 
        setModalConfig({ isOpen: true, title: '內容太短', message: `面試過程請至少填寫 200 字 (目前 ${formData.interviewExperience.length} 字)`, type: 'error', newPostId: null }); return; 
    }
    if (activeTab === 'WORK' && formData.workContent.length < 200) { 
        setModalConfig({ isOpen: true, title: '內容太短', message: `工作內容請至少填寫 200 字 (目前 ${formData.workContent.length} 字)`, type: 'error', newPostId: null }); return; 
    }
    if (formData.advice && formData.advice.length > 0 && formData.advice.length < 150) { 
        setModalConfig({ isOpen: true, title: '內容太短', message: `建議內容請至少填寫 150 字 (目前 ${formData.advice.length} 字)`, type: 'error', newPostId: null }); return; 
    }

    setIsSubmitting(true);
    try {
      let statusToSend = 'PASS';
      if (formData.interviewStatus === 'FAILED') statusToSend = 'FAIL';
      if (formData.interviewStatus === 'WAITING') statusToSend = 'PENDING';

      const payload = {
        type: activeTab,
        ...formData,
        salary: Number(formData.salary),
        bonusAmount: Number(formData.bonusAmount || 0),
        yearEndBonusAmount: Number(formData.yearEndBonusAmount || 0),
        workYearsAtCompany: Number(formData.workYearsAtCompany || 0),
        totalWorkYears: Number(formData.totalWorkYears || 0),
        interviewStatus: statusToSend,
        salaryConfig 
      };

      const response = await api.post(activeTab === 'INTERVIEW' ? '/interviews' : '/work-shares', payload);
      
      if (response.data && response.data.currentCoins !== undefined) {
          updateUser({ t_coins: response.data.currentCoins });
      }
      
      setModalConfig({ 
          isOpen: true, 
          title: '發布成功', 
          message: isNewCompany ? '獲得 20 + 30 (開拓) T幣！' : '獲得 20 T幣！', 
          type: 'success',
          newPostId: response.data.id
      });

    } catch (error) {
      setModalConfig({ isOpen: true, title: '發布失敗', message: getApiErrorMessage(error, '發布失敗，請稍後再試。'), type: 'error', newPostId: null });
    } finally { setIsSubmitting(false); }
  };

  const closeModal = () => {
    setModalConfig({ ...modalConfig, isOpen: false });
    if (modalConfig.type === 'success' && modalConfig.newPostId) {
        // 根據類型跳轉不同詳細頁
        const targetPath = activeTab === 'INTERVIEW' 
            ? `/interviews/${modalConfig.newPostId}` 
            : `/work-shares/${modalConfig.newPostId}`;
        navigate(targetPath);
    }
  };

  const RatingRange = ({ label, name, value, minText, maxText }: any) => (
    <div className="mb-6">
      <div className="flex justify-between mb-2">
        <label className="font-bold text-gray-800 text-xs">{label}</label>
        <span className="text-indigo-600 font-bold text-xs">{value} 分</span>
      </div>
      <input type="range" min="1" max="5" step="1" value={value} onChange={(e) => setFormData(prev => ({ ...prev, [name]: Number(e.target.value) }))} className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-indigo-600" />
      <div className="flex justify-between text-[10px] text-gray-400 mt-1"><span>{minText}</span><span>{maxText}</span></div>
    </div>
  );

  return (
    <div className="max-w-3xl mx-auto p-6 bg-gray-50 min-h-screen">
      <Modal
        open={modalConfig.isOpen}
        title={modalConfig.title}
        message={modalConfig.message}
        variant={modalConfig.type === 'success' ? 'success' : 'error'}
        onClose={closeModal}
      />
      
      <div className="bg-white rounded-2xl shadow-xl p-8">
        <h1 className="text-2xl font-black text-gray-800 mb-8">✏️ 分享你的職涯情報</h1>
        
        {/* 🔥 切換按鈕區 (修復樣式) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
            {/* Interview Button */}
            <button
                type="button"
                onClick={() => setActiveTab('INTERVIEW')}
                className={`relative p-6 rounded-3xl border-2 text-left transition-all overflow-hidden group ${
                activeTab === 'INTERVIEW'
                    ? 'bg-indigo-50 border-indigo-200 shadow-md'
                    : 'bg-white border-gray-100 hover:border-indigo-100 hover:shadow-sm'
                }`}
            >
                <div className="relative z-10">
                <h3 className={`text-lg font-black mb-2 ${activeTab === 'INTERVIEW' ? 'text-indigo-700' : 'text-gray-800'}`}>分享面試心得</h3>
                <p className={`text-sm font-medium ${activeTab === 'INTERVIEW' ? 'text-indigo-500' : 'text-gray-400'}`}>造福求職者，分享面試流程與考題</p>
                </div>
                <div className={`absolute -bottom-4 -right-4 text-7xl transition-all opacity-20 group-hover:scale-110 ${activeTab === 'INTERVIEW' ? 'text-indigo-300' : 'text-gray-200'}`}>🎤</div>
            </button>

            {/* Work Button */}
            <button
                type="button"
                onClick={() => setActiveTab('WORK')}
                className={`relative p-6 rounded-3xl border-2 text-left transition-all overflow-hidden group ${
                activeTab === 'WORK'
                    ? 'bg-orange-50 border-orange-200 shadow-md'
                    : 'bg-white border-gray-100 hover:border-orange-100 hover:shadow-sm'
                }`}
            >
                <div className="relative z-10">
                <h3 className={`text-lg font-black mb-2 ${activeTab === 'WORK' ? 'text-orange-700' : 'text-gray-800'}`}>揭露職場現況</h3>
                <p className={`text-sm font-medium ${activeTab === 'WORK' ? 'text-orange-500' : 'text-gray-400'}`}>工時、薪資、真實工作氛圍</p>
                </div>
                <div className={`absolute -bottom-4 -right-4 text-7xl transition-all opacity-20 group-hover:scale-110 ${activeTab === 'WORK' ? 'text-orange-300' : 'text-gray-200'}`}>💼</div>
            </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="bg-indigo-50/30 p-6 rounded-2xl border border-indigo-100 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div><label className="text-[10px] font-bold text-gray-500 uppercase">1. 目標公司</label><CompanySearch onSelect={handleCompanySelect} /></div>
                <div><label className="text-[10px] font-bold text-gray-500 uppercase">2. 統一編號</label><input name="taxId" value={formData.taxId} onChange={handleChange} disabled={!isNewCompany} className="w-full p-2.5 border rounded-lg bg-gray-50 outline-none" placeholder="已鎖定" /></div>
              </div>
              <div>
                <label className="text-[10px] font-bold text-gray-500 uppercase">3. 所屬產業分類 *</label>
                <select 
                    name="industry" 
                    value={formData.industry} 
                    onChange={handleChange} 
                    disabled={isIndustryLocked}
                    className={`w-full p-2.5 border rounded-lg outline-none ${isIndustryLocked ? 'bg-gray-100 text-gray-500 cursor-not-allowed' : 'bg-white'}`} 
                    required
                >
                    <option value="">-- 請選取該公司所屬行業 (必填) --</option>
                    {INDUSTRIES.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                </select>
                {isIndustryLocked && <p className="text-[10px] text-gray-400 mt-1">* 此公司產業已鎖定，如需修改請聯繫客服</p>}
              </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
              <div><label className="text-xs font-bold text-gray-700">工作地點</label><select name="city" value={formData.city} onChange={handleChange} className="w-full p-2.5 border rounded-lg outline-none">{cities.map(c => <option key={c} value={c}>{c}</option>)}</select></div>
              <div>
                  <label className="text-xs font-bold text-gray-700">{activeTab === 'INTERVIEW' ? '面試年月' : '到職年月'}</label>
                  <input 
                    type="month" name={activeTab === 'INTERVIEW' ? "interviewDate" : "startDate"} 
                    value={activeTab === 'INTERVIEW' ? formData.interviewDate : formData.startDate} 
                    onChange={handleChange} onClick={(e) => e.currentTarget.showPicker()}
                    className="w-full p-2.5 border rounded-lg cursor-pointer outline-none" required 
                  />
              </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
              <div><label className="text-xs font-bold text-gray-700">應徵/所屬部門</label><input name="department" value={formData.department} onChange={handleChange} placeholder="例如: 研發部" className="w-full p-2.5 border rounded-lg outline-none" required /></div>
              <div>
                <label className="text-xs font-bold text-gray-700">{activeTab === 'INTERVIEW' ? '應徵職務' : '部門人數'}</label>
                {activeTab === 'INTERVIEW' ? (
                  <input name="jobTitle" value={formData.jobTitle} onChange={handleChange} placeholder="例如: 工程師" className="w-full p-2.5 border rounded-lg outline-none" required />
                ) : (
                  <select name="departmentSize" value={formData.departmentSize} onChange={handleChange} className="w-full p-2.5 border rounded-lg bg-white outline-none">{departmentSizes.map(s => <option key={s} value={s}>{s}</option>)}</select>
                )}
              </div>
          </div>

          {activeTab === 'WORK' && (
              <div className="grid grid-cols-2 gap-4">
                  <div><label className="text-xs font-bold text-gray-700">現職年資 (年)</label><input type="number" name="workYearsAtCompany" value={formData.workYearsAtCompany} onChange={handleChange} placeholder="1.5" className="w-full p-2.5 border rounded-lg outline-none" /></div>
                  <div><label className="text-xs font-bold text-gray-700">總工作年資 (年)</label><input type="number" name="totalWorkYears" value={formData.totalWorkYears} onChange={handleChange} placeholder="5" className="w-full p-2.5 border rounded-lg outline-none" /></div>
              </div>
          )}

          <div className="bg-yellow-50 p-6 rounded-2xl border border-yellow-100 space-y-4">
            <div className="flex justify-between items-center">
                <h3 className="text-yellow-800 font-bold flex items-center gap-2 text-sm">💰 薪資情報計算</h3>
                {calculatedResults.totalAnnualSalary > 0 && (
                    <div className="text-right">
                        <span className="text-[10px] text-yellow-600 font-bold block uppercase">預估平均月薪 (含獎金)</span>
                        <span className="text-lg font-black text-yellow-700">${calculatedResults.avgMonthlySalary.toLocaleString()}</span>
                    </div>
                )}
            </div>
            <div className="flex gap-2">
                <div className="relative flex-1">
                    <input type="number" name="salary" value={formData.salary || ''} onChange={handleChange} placeholder="金額" className="w-full p-2.5 border rounded-lg outline-none" required />
                </div>
                <select name="salaryUnit" value={formData.salaryUnit} onChange={handleChange} className="w-24 p-2.5 border rounded-lg bg-white font-bold outline-none">
                    {salaryUnits.map(unit => <option key={unit.value} value={unit.value}>{unit.label}</option>)}
                </select>
            </div>

            {formData.salaryUnit === 'ANNUAL' && (
                <div className="flex items-center gap-4 p-3 bg-white/50 rounded-lg border border-yellow-200">
                    <span className="text-[10px] text-yellow-700 font-bold">是否包含獎金/年終？</span>
                    <div className="flex bg-yellow-100 p-0.5 rounded-md">
                        <button type="button" onClick={() => setSalaryConfig({...salaryConfig, annualIncludesAll: true})} className={`px-3 py-0.5 rounded-md text-[10px] font-bold ${salaryConfig.annualIncludesAll ? 'bg-white shadow-sm' : ''}`}>是</button>
                        <button type="button" onClick={() => setSalaryConfig({...salaryConfig, annualIncludesAll: false})} className={`px-3 py-0.5 rounded-md text-[10px] font-bold ${!salaryConfig.annualIncludesAll ? 'bg-white shadow-sm' : ''}`}>否</button>
                    </div>
                </div>
            )}

            {(formData.salaryUnit === 'MONTHLY' || (formData.salaryUnit === 'ANNUAL' && !salaryConfig.annualIncludesAll)) && (
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="text-[10px] font-bold text-yellow-700">獎金 ( 分紅 )</label>
                        <div className="flex gap-1">
                            <input type="number" name="bonusAmount" value={formData.bonusAmount} onChange={handleChange} className="flex-1 p-2 border rounded-lg outline-none" />
                            <select value={salaryConfig.bonusType} onChange={(e) => setSalaryConfig({...salaryConfig, bonusType: e.target.value as any})} className="p-2 border rounded-lg text-[10px] outline-none">
                                {bonusUnits.map(u => <option key={u.value} value={u.value}>{u.label}</option>)}
                            </select>
                        </div>
                    </div>
                    <div>
                        <label className="text-[10px] font-bold text-yellow-700">年終獎金</label>
                        <div className="flex gap-1">
                            <input type="number" name="yearEndBonusAmount" value={formData.yearEndBonusAmount} onChange={handleChange} className="flex-1 p-2 border rounded-lg outline-none" />
                            <select value={salaryConfig.yearEndType} onChange={(e) => setSalaryConfig({...salaryConfig, yearEndType: e.target.value as any})} className="p-2 border rounded-lg text-[10px] outline-none">
                                {bonusUnits.map(u => <option key={u.value} value={u.value}>{u.label}</option>)}
                            </select>
                        </div>
                    </div>
                </div>
            )}
          </div>

          <div className="bg-indigo-50 p-6 rounded-xl border border-indigo-100">
             <h3 className="text-indigo-800 font-bold mb-6 flex items-center gap-2 text-sm">📊 詳細評分</h3>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8">
                 <RatingRange label="🏢 環境評分" name="environmentRating" value={formData.environmentRating} minText="差" maxText="優" />
                 {activeTab === 'INTERVIEW' ? (
                   <>
                        <RatingRange label="🧘 人資態度" name="hrRating" value={formData.hrRating} minText="惡劣" maxText="親切" />
                        <RatingRange label="📝 面試專業度" name="interviewContentRating" value={formData.interviewContentRating} minText="隨便" maxText="專業" />
                        <RatingRange label="⚡ 回復效率" name="replyEfficiencyRating" value={formData.replyEfficiencyRating} minText="慢" maxText="快" />
                   </>
                 ) : (
                   <>
                        <RatingRange label="💪 工作負荷" name="workloadRating" value={formData.workloadRating} minText="重" maxText="輕" />
                        <RatingRange label="⏰ 加班頻率" name="overtimeRating" value={formData.overtimeRating} minText="高" maxText="低" />
                        <RatingRange label="🤝 部門氣氛" name="teamAtmosphereRating" value={formData.teamAtmosphereRating} minText="悶" maxText="佳" />
                        <RatingRange label="👑 主管風格" name="managerStyleRating" value={formData.managerStyleRating} minText="嚴" maxText="寬" />
                   </>
                 )}
                 <RatingRange label="🚀 未來發展性" name="futureDevelopmentRating" value={formData.futureDevelopmentRating} minText="低" maxText="高" />
             </div>
          </div>

          <div className="space-y-4">
            {activeTab === 'INTERVIEW' && (
                <div><label className="block text-xs font-bold text-gray-700 mb-1">面試結果</label>
                <select name="interviewStatus" value={formData.interviewStatus} onChange={handleChange} className="w-full p-2.5 border rounded-lg bg-white outline-none">
                    <option value="PASSED">通過</option><option value="FAILED">未通過</option><option value="WAITING">等待中</option>
                </select></div>
            )}
            
            <div>
              <textarea
                name={activeTab === 'INTERVIEW' ? "interviewExperience" : "workContent"}
                value={activeTab === 'INTERVIEW' ? formData.interviewExperience : formData.workContent}
                onChange={handleChange}
                placeholder={activeTab === 'INTERVIEW' ? "請分享面試過程與考題 (至少200字)" : "請分享日常工作內容與心得 (至少200字)"}
                className="w-full p-4 border rounded-lg h-40 outline-none"
                required
              />
              <CharCounter
                current={activeTab === 'INTERVIEW' ? formData.interviewExperience.length : formData.workContent.length}
                min={200}
              />
            </div>

            <div>
              <textarea
                name="advice" value={formData.advice} onChange={handleChange}
                placeholder="給求職者或新人的建議 (至少 150 字)..." className="w-full p-4 border rounded-lg h-32 outline-none"
              />
              <CharCounter current={formData.advice.length} min={150} optional />
            </div>
          </div>

          <button type="submit" disabled={isSubmitting} className="w-full py-4 rounded-xl font-bold bg-indigo-600 text-white shadow-lg active:scale-95 disabled:bg-gray-400 transition-all">
            {isSubmitting ? '發布中...' : `確認發布 (+${20 + (isNewCompany ? 30 : 0)} T幣)`}
          </button>
        </form>
      </div>
    </div>
  );
}