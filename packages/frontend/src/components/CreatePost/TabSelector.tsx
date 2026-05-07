import type { ActiveTab } from './types';

interface Props {
  activeTab: ActiveTab;
  onChange: (tab: ActiveTab) => void;
}

const TABS: {
  value: ActiveTab;
  title: string;
  desc: string;
  emoji: string;
  activeClasses: string;
  textActive: string;
  textIdle: string;
  emojiActive: string;
}[] = [
  {
    value: 'INTERVIEW',
    title: '分享面試心得',
    desc: '造福求職者，分享面試流程與考題',
    emoji: '🎤',
    activeClasses: 'bg-indigo-50 border-indigo-200 shadow-md',
    textActive: 'text-indigo-700',
    textIdle: 'text-gray-800',
    emojiActive: 'text-indigo-300',
  },
  {
    value: 'WORK',
    title: '揭露職場現況',
    desc: '工時、薪資、真實工作氛圍',
    emoji: '💼',
    activeClasses: 'bg-orange-50 border-orange-200 shadow-md',
    textActive: 'text-orange-700',
    textIdle: 'text-gray-800',
    emojiActive: 'text-orange-300',
  },
];

export default function TabSelector({ activeTab, onChange }: Props) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10" role="tablist">
      {TABS.map((tab) => {
        const active = activeTab === tab.value;
        return (
          <button
            key={tab.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(tab.value)}
            className={`relative p-6 rounded-3xl border-2 text-left transition-all overflow-hidden group ${
              active
                ? tab.activeClasses
                : 'bg-white border-gray-100 hover:border-indigo-100 hover:shadow-sm'
            }`}
          >
            <div className="relative z-10">
              <h3 className={`text-lg font-black mb-2 ${active ? tab.textActive : tab.textIdle}`}>
                {tab.title}
              </h3>
              <p className={`text-sm font-medium ${active ? tab.textActive.replace('700', '500') : 'text-gray-400'}`}>
                {tab.desc}
              </p>
            </div>
            <div
              aria-hidden="true"
              className={`absolute -bottom-4 -right-4 text-7xl transition-all opacity-20 group-hover:scale-110 ${
                active ? tab.emojiActive : 'text-gray-200'
              }`}
            >
              {tab.emoji}
            </div>
          </button>
        );
      })}
    </div>
  );
}
