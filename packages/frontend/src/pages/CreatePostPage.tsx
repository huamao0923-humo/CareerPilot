// Path: src/pages/CreatePostPage.tsx
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FormProvider, useForm } from 'react-hook-form';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import Modal from '../components/ui/Modal';
import TabSelector from '../components/CreatePost/TabSelector';
import CompanyFields from '../components/CreatePost/CompanyFields';
import LocationFields from '../components/CreatePost/LocationFields';
import SalarySection from '../components/CreatePost/SalarySection';
import RatingsSection from '../components/CreatePost/RatingsSection';
import ContentFields from '../components/CreatePost/ContentFields';
import { DEFAULT_FORM_VALUES } from '../components/CreatePost/types';
import type { ActiveTab, CreatePostFormValues } from '../components/CreatePost/types';
import { getApiErrorMessage } from '../lib/apiError';

interface ModalState {
  isOpen: boolean;
  title: string;
  message: string;
  type: 'success' | 'error';
  newPostId: number | null;
}

export default function CreatePostPage() {
  const navigate = useNavigate();
  const { isAuthenticated, updateUser } = useAuth();

  const [activeTab, setActiveTab] = useState<ActiveTab>('INTERVIEW');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isNewCompany, setIsNewCompany] = useState(false);
  const [isIndustryLocked, setIsIndustryLocked] = useState(false);
  const [modal, setModal] = useState<ModalState>({
    isOpen: false,
    title: '',
    message: '',
    type: 'error',
    newPostId: null,
  });

  const methods = useForm<CreatePostFormValues>({
    defaultValues: DEFAULT_FORM_VALUES,
    mode: 'onSubmit',
  });

  const handleCompanySelect = (company: {
    id?: number;
    name: string;
    taxId: string;
    industry?: string;
  }) => {
    methods.setValue('companyName', company.name);
    methods.setValue('taxId', company.taxId ?? '');
    methods.setValue('companyId', company.id);
    methods.setValue('industry', company.industry ?? '');
    setIsNewCompany(!company.id);
    setIsIndustryLocked(Boolean(company.industry));
  };

  const onSubmit = async (data: CreatePostFormValues) => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    if (!data.companyName || !data.industry) {
      setModal({ isOpen: true, title: '資料未填', message: '請填寫公司名稱與產業分類。', type: 'error', newPostId: null });
      return;
    }

    if (activeTab === 'INTERVIEW' && data.interviewExperience.length < 200) {
      setModal({
        isOpen: true,
        title: '內容太短',
        message: `面試過程請至少填寫 200 字 (目前 ${data.interviewExperience.length} 字)`,
        type: 'error',
        newPostId: null,
      });
      return;
    }
    if (activeTab === 'WORK' && data.workContent.length < 200) {
      setModal({
        isOpen: true,
        title: '內容太短',
        message: `工作內容請至少填寫 200 字 (目前 ${data.workContent.length} 字)`,
        type: 'error',
        newPostId: null,
      });
      return;
    }
    if (data.advice.length > 0 && data.advice.length < 150) {
      setModal({
        isOpen: true,
        title: '內容太短',
        message: `建議內容請至少填寫 150 字 (目前 ${data.advice.length} 字)`,
        type: 'error',
        newPostId: null,
      });
      return;
    }

    setIsSubmitting(true);
    try {
      let statusToSend = 'PASS';
      if (data.interviewStatus === 'FAILED') statusToSend = 'FAIL';
      if (data.interviewStatus === 'WAITING') statusToSend = 'PENDING';

      const payload = {
        type: activeTab,
        ...data,
        salary: Number(data.salary),
        bonusAmount: Number(data.bonusAmount || 0),
        yearEndBonusAmount: Number(data.yearEndBonusAmount || 0),
        workYearsAtCompany: Number(data.workYearsAtCompany || 0),
        totalWorkYears: Number(data.totalWorkYears || 0),
        interviewStatus: statusToSend,
        salaryConfig: {
          annualIncludesAll: data.annualIncludesAll,
          bonusType: data.bonusType,
          yearEndType: data.yearEndType,
        },
      };

      const endpoint = activeTab === 'INTERVIEW' ? '/interviews' : '/work-shares';
      const response = await api.post(endpoint, payload);

      if (response.data?.currentCoins !== undefined) {
        updateUser({ t_coins: response.data.currentCoins });
      }

      setModal({
        isOpen: true,
        title: '發布成功',
        message: isNewCompany ? '獲得 20 + 30 (開拓) T幣！' : '獲得 20 T幣！',
        type: 'success',
        newPostId: response.data.id,
      });
    } catch (error) {
      setModal({
        isOpen: true,
        title: '發布失敗',
        message: getApiErrorMessage(error, '發布失敗，請稍後再試。'),
        type: 'error',
        newPostId: null,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const closeModal = () => {
    const wasSuccess = modal.type === 'success';
    const targetId = modal.newPostId;
    setModal((prev) => ({ ...prev, isOpen: false }));
    if (wasSuccess && targetId) {
      const targetPath = activeTab === 'INTERVIEW' ? `/interviews/${targetId}` : `/work-shares/${targetId}`;
      navigate(targetPath);
    }
  };

  return (
    <div className="max-w-3xl mx-auto p-6 bg-gray-50 min-h-screen">
      <Modal
        open={modal.isOpen}
        title={modal.title}
        message={modal.message}
        variant={modal.type}
        onClose={closeModal}
      />

      <div className="bg-white rounded-2xl shadow-xl p-8">
        <h1 className="text-2xl font-black text-gray-800 mb-8">✏️ 分享你的職涯情報</h1>

        <TabSelector activeTab={activeTab} onChange={setActiveTab} />

        <FormProvider {...methods}>
          <form onSubmit={methods.handleSubmit(onSubmit)} className="space-y-6">
            <CompanyFields
              isNewCompany={isNewCompany}
              isIndustryLocked={isIndustryLocked}
              onCompanySelect={handleCompanySelect}
            />

            <LocationFields activeTab={activeTab} />

            <SalarySection />

            <RatingsSection activeTab={activeTab} />

            <ContentFields activeTab={activeTab} />

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-4 rounded-xl font-bold bg-indigo-600 text-white shadow-lg active:scale-95 disabled:bg-gray-400 transition-all"
            >
              {isSubmitting ? '發布中...' : `確認發布 (+${20 + (isNewCompany ? 30 : 0)} T幣)`}
            </button>
          </form>
        </FormProvider>
      </div>
    </div>
  );
}
