import { useFormContext } from 'react-hook-form';
import CompanySearch from '../CompanySearch';
import { INDUSTRIES } from '../../constants/industries';
import type { CreatePostFormValues } from './types';

interface Props {
  isNewCompany: boolean;
  isIndustryLocked: boolean;
  onCompanySelect: (company: { id?: number; name: string; taxId: string; industry?: string }) => void;
}

export default function CompanyFields({ isNewCompany, isIndustryLocked, onCompanySelect }: Props) {
  const { register } = useFormContext<CreatePostFormValues>();

  return (
    <div className="bg-indigo-50/30 p-6 rounded-2xl border border-indigo-100 space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="text-[10px] font-bold text-gray-500 uppercase">1. 目標公司</label>
          <CompanySearch onSelect={onCompanySelect} />
        </div>
        <div>
          <label htmlFor="taxId" className="text-[10px] font-bold text-gray-500 uppercase">
            2. 統一編號
          </label>
          <input
            id="taxId"
            {...register('taxId', {
              setValueAs: (v) => String(v ?? '').replace(/\D/g, '').slice(0, 8),
            })}
            disabled={!isNewCompany}
            className="w-full p-2.5 border rounded-lg bg-gray-50 outline-none"
            placeholder={isNewCompany ? '輸入 8 位數字' : '已鎖定'}
          />
        </div>
      </div>

      <div>
        <label htmlFor="industry" className="text-[10px] font-bold text-gray-500 uppercase">
          3. 所屬產業分類 *
        </label>
        <select
          id="industry"
          {...register('industry')}
          disabled={isIndustryLocked}
          className={`w-full p-2.5 border rounded-lg outline-none ${
            isIndustryLocked ? 'bg-gray-100 text-gray-500 cursor-not-allowed' : 'bg-white'
          }`}
          required
        >
          <option value="">-- 請選取該公司所屬行業 (必填) --</option>
          {INDUSTRIES.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        {isIndustryLocked && (
          <p className="text-[10px] text-gray-400 mt-1">* 此公司產業已鎖定，如需修改請聯繫客服</p>
        )}
      </div>
    </div>
  );
}
