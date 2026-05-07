import { useFormContext } from 'react-hook-form';
import { CITIES } from '../../constants/cities';
import { DEPARTMENT_SIZES } from './types';
import type { ActiveTab, CreatePostFormValues } from './types';

interface Props {
  activeTab: ActiveTab;
}

export default function LocationFields({ activeTab }: Props) {
  const { register } = useFormContext<CreatePostFormValues>();
  const isInterview = activeTab === 'INTERVIEW';

  return (
    <>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="city" className="text-xs font-bold text-gray-700">
            工作地點
          </label>
          <select id="city" {...register('city')} className="w-full p-2.5 border rounded-lg outline-none">
            {CITIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor={isInterview ? 'interviewDate' : 'startDate'} className="text-xs font-bold text-gray-700">
            {isInterview ? '面試年月' : '到職年月'}
          </label>
          <input
            id={isInterview ? 'interviewDate' : 'startDate'}
            type="month"
            {...register(isInterview ? 'interviewDate' : 'startDate')}
            onClick={(e) => (e.currentTarget as HTMLInputElement).showPicker?.()}
            className="w-full p-2.5 border rounded-lg cursor-pointer outline-none"
            required
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="department" className="text-xs font-bold text-gray-700">
            應徵/所屬部門
          </label>
          <input
            id="department"
            {...register('department')}
            placeholder="例如: 研發部"
            className="w-full p-2.5 border rounded-lg outline-none"
            required
          />
        </div>
        <div>
          <label htmlFor={isInterview ? 'jobTitle' : 'departmentSize'} className="text-xs font-bold text-gray-700">
            {isInterview ? '應徵職務' : '部門人數'}
          </label>
          {isInterview ? (
            <input
              id="jobTitle"
              {...register('jobTitle')}
              placeholder="例如: 工程師"
              className="w-full p-2.5 border rounded-lg outline-none"
              required
            />
          ) : (
            <select
              id="departmentSize"
              {...register('departmentSize')}
              className="w-full p-2.5 border rounded-lg bg-white outline-none"
            >
              {DEPARTMENT_SIZES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      {!isInterview && (
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="workYearsAtCompany" className="text-xs font-bold text-gray-700">
              現職年資 (年)
            </label>
            <input
              id="workYearsAtCompany"
              type="number"
              step="0.1"
              {...register('workYearsAtCompany')}
              placeholder="1.5"
              className="w-full p-2.5 border rounded-lg outline-none"
            />
          </div>
          <div>
            <label htmlFor="totalWorkYears" className="text-xs font-bold text-gray-700">
              總工作年資 (年)
            </label>
            <input
              id="totalWorkYears"
              type="number"
              step="0.1"
              {...register('totalWorkYears')}
              placeholder="5"
              className="w-full p-2.5 border rounded-lg outline-none"
            />
          </div>
        </div>
      )}
    </>
  );
}
