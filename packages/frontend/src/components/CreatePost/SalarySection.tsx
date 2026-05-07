import { useFormContext, useWatch } from 'react-hook-form';
import { BONUS_UNITS, SALARY_UNITS } from './types';
import type { CreatePostFormValues } from './types';
import { useSalaryCalculation } from './useSalaryCalculation';

export default function SalarySection() {
  const { register, control, setValue } = useFormContext<CreatePostFormValues>();
  const salaryUnit = useWatch({ control, name: 'salaryUnit' });
  const annualIncludesAll = useWatch({ control, name: 'annualIncludesAll' });
  const { totalAnnualSalary, avgMonthlySalary } = useSalaryCalculation();

  const showBonusInputs = salaryUnit === 'MONTHLY' || (salaryUnit === 'ANNUAL' && !annualIncludesAll);

  return (
    <div className="bg-yellow-50 p-6 rounded-2xl border border-yellow-100 space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-yellow-800 font-bold flex items-center gap-2 text-sm">💰 薪資情報計算</h3>
        {totalAnnualSalary > 0 && (
          <div className="text-right">
            <span className="text-[10px] text-yellow-600 font-bold block uppercase">預估平均月薪 (含獎金)</span>
            <span className="text-lg font-black text-yellow-700">
              ${avgMonthlySalary.toLocaleString()}
            </span>
          </div>
        )}
      </div>

      <div className="flex gap-2">
        <div className="relative flex-1">
          <label htmlFor="salary" className="sr-only">
            薪資金額
          </label>
          <input
            id="salary"
            type="number"
            {...register('salary', { valueAsNumber: true })}
            placeholder="金額"
            className="w-full p-2.5 border rounded-lg outline-none"
            required
          />
        </div>
        <label htmlFor="salaryUnit" className="sr-only">
          薪資單位
        </label>
        <select
          id="salaryUnit"
          {...register('salaryUnit')}
          className="w-24 p-2.5 border rounded-lg bg-white font-bold outline-none"
        >
          {SALARY_UNITS.map((u) => (
            <option key={u.value} value={u.value}>
              {u.label}
            </option>
          ))}
        </select>
      </div>

      {salaryUnit === 'ANNUAL' && (
        <div className="flex items-center gap-4 p-3 bg-white/50 rounded-lg border border-yellow-200">
          <span className="text-[10px] text-yellow-700 font-bold">是否包含獎金/年終？</span>
          <div className="flex bg-yellow-100 p-0.5 rounded-md" role="radiogroup" aria-label="年薪是否包含獎金">
            <button
              type="button"
              role="radio"
              aria-checked={annualIncludesAll}
              onClick={() => setValue('annualIncludesAll', true)}
              className={`px-3 py-0.5 rounded-md text-[10px] font-bold ${annualIncludesAll ? 'bg-white shadow-sm' : ''}`}
            >
              是
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={!annualIncludesAll}
              onClick={() => setValue('annualIncludesAll', false)}
              className={`px-3 py-0.5 rounded-md text-[10px] font-bold ${!annualIncludesAll ? 'bg-white shadow-sm' : ''}`}
            >
              否
            </button>
          </div>
        </div>
      )}

      {showBonusInputs && (
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="bonusAmount" className="text-[10px] font-bold text-yellow-700">
              獎金 ( 分紅 )
            </label>
            <div className="flex gap-1">
              <input
                id="bonusAmount"
                type="number"
                {...register('bonusAmount')}
                className="flex-1 p-2 border rounded-lg outline-none"
              />
              <select
                {...register('bonusType')}
                className="p-2 border rounded-lg text-[10px] outline-none"
                aria-label="獎金單位"
              >
                {BONUS_UNITS.map((u) => (
                  <option key={u.value} value={u.value}>
                    {u.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label htmlFor="yearEndBonusAmount" className="text-[10px] font-bold text-yellow-700">
              年終獎金
            </label>
            <div className="flex gap-1">
              <input
                id="yearEndBonusAmount"
                type="number"
                {...register('yearEndBonusAmount')}
                className="flex-1 p-2 border rounded-lg outline-none"
              />
              <select
                {...register('yearEndType')}
                className="p-2 border rounded-lg text-[10px] outline-none"
                aria-label="年終獎金單位"
              >
                {BONUS_UNITS.map((u) => (
                  <option key={u.value} value={u.value}>
                    {u.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
