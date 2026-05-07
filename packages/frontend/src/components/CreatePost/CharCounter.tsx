interface Props {
  current: number;
  min: number;
  max?: number;
  optional?: boolean;
}

export default function CharCounter({ current, min, max, optional }: Props) {
  const reached = current >= min;
  const overMax = max !== undefined && current > max;
  const empty = current === 0;
  const percent = Math.min(100, (current / min) * 100);

  let label: string;
  let color: string;
  let barColor: string;

  if (empty && optional) {
    label = `選填，若填寫請至少 ${min} 字`;
    color = 'text-gray-400';
    barColor = 'bg-gray-200';
  } else if (overMax) {
    label = `超過上限（目前 ${current} / 上限 ${max}）`;
    color = 'text-red-600';
    barColor = 'bg-red-500';
  } else if (reached) {
    label = `✓ 已達門檻（${current} 字）`;
    color = 'text-green-600';
    barColor = 'bg-green-500';
  } else {
    label = `差 ${min - current} 字達到門檻（${current} / ${min}）`;
    color = 'text-amber-600';
    barColor = 'bg-amber-500';
  }

  return (
    <div className="mt-1.5" aria-live="polite">
      <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
        <div
          className={`h-full ${barColor} transition-all duration-300`}
          style={{ width: `${percent}%` }}
        />
      </div>
      <p className={`text-[11px] font-medium mt-1 ${color}`}>{label}</p>
    </div>
  );
}
