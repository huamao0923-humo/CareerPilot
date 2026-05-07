import RatingRange from './RatingRange';
import type { ActiveTab } from './types';

interface Props {
  activeTab: ActiveTab;
}

export default function RatingsSection({ activeTab }: Props) {
  const isInterview = activeTab === 'INTERVIEW';
  return (
    <div className="bg-indigo-50 p-6 rounded-xl border border-indigo-100">
      <h3 className="text-indigo-800 font-bold mb-6 flex items-center gap-2 text-sm">📊 詳細評分</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8">
        <RatingRange name="environmentRating" label="🏢 環境評分" minText="差" maxText="優" />
        {isInterview ? (
          <>
            <RatingRange name="hrRating" label="🧘 人資態度" minText="惡劣" maxText="親切" />
            <RatingRange name="interviewContentRating" label="📝 面試專業度" minText="隨便" maxText="專業" />
            <RatingRange name="replyEfficiencyRating" label="⚡ 回復效率" minText="慢" maxText="快" />
          </>
        ) : (
          <>
            <RatingRange name="workloadRating" label="💪 工作負荷" minText="重" maxText="輕" />
            <RatingRange name="overtimeRating" label="⏰ 加班頻率" minText="高" maxText="低" />
            <RatingRange name="teamAtmosphereRating" label="🤝 部門氣氛" minText="悶" maxText="佳" />
            <RatingRange name="managerStyleRating" label="👑 主管風格" minText="嚴" maxText="寬" />
          </>
        )}
        <RatingRange name="futureDevelopmentRating" label="🚀 未來發展性" minText="低" maxText="高" />
      </div>
    </div>
  );
}
