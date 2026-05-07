import { useFormContext, useWatch } from 'react-hook-form';
import CharCounter from './CharCounter';
import type { ActiveTab, CreatePostFormValues } from './types';

interface Props {
  activeTab: ActiveTab;
}

export default function ContentFields({ activeTab }: Props) {
  const { register, control } = useFormContext<CreatePostFormValues>();
  const isInterview = activeTab === 'INTERVIEW';

  const interviewExperience = useWatch({ control, name: 'interviewExperience' });
  const workContent = useWatch({ control, name: 'workContent' });
  const advice = useWatch({ control, name: 'advice' });

  const mainName = isInterview ? 'interviewExperience' : 'workContent';
  const mainValue = isInterview ? interviewExperience : workContent;
  const placeholder = isInterview
    ? '請分享面試過程與考題 (至少200字)'
    : '請分享日常工作內容與心得 (至少200字)';

  return (
    <div className="space-y-4">
      {isInterview && (
        <div>
          <label htmlFor="interviewStatus" className="block text-xs font-bold text-gray-700 mb-1">
            面試結果
          </label>
          <select
            id="interviewStatus"
            {...register('interviewStatus')}
            className="w-full p-2.5 border rounded-lg bg-white outline-none"
          >
            <option value="PASSED">通過</option>
            <option value="FAILED">未通過</option>
            <option value="WAITING">等待中</option>
          </select>
        </div>
      )}

      <div>
        <label htmlFor={mainName} className="sr-only">
          {isInterview ? '面試過程' : '工作內容'}
        </label>
        <textarea
          id={mainName}
          {...register(mainName)}
          placeholder={placeholder}
          className="w-full p-4 border rounded-lg h-40 outline-none"
          required
        />
        <CharCounter current={(mainValue ?? '').length} min={200} />
      </div>

      <div>
        <label htmlFor="advice" className="sr-only">
          給求職者建議
        </label>
        <textarea
          id="advice"
          {...register('advice')}
          placeholder="給求職者或新人的建議 (至少 150 字)..."
          className="w-full p-4 border rounded-lg h-32 outline-none"
        />
        <CharCounter current={(advice ?? '').length} min={150} optional />
      </div>
    </div>
  );
}
