import { formatChangePct } from '@/lib/format';

/** 沒有單位的整數金額，用在表頭已標示單位的地方 */
export const formatAmount = (amount: number) => Math.round(amount).toLocaleString('zh-TW');

/** 只陳述差額，不用紅綠色暗示好壞。 */
export function Difference({ value, reference }: { value: number; reference: number }) {
  const difference = value - reference;
  if (difference === 0) return <>相同</>;
  const percent = Math.round((difference / reference) * 1000) / 10;
  return (
    <>
      {difference > 0 ? '+' : ''}
      {formatAmount(difference)}
      <span className="block text-xs text-muted-foreground">{formatChangePct(percent)}</span>
    </>
  );
}
