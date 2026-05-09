import type { Metadata } from 'next';
import StrategyClient from './StrategyClient';

export const metadata: Metadata = {
  title: '求職戰情室',
  description: 'Offer 決策矩陣 + 職涯路徑導航：理性決策，感性生活',
};

export default function StrategyPage() {
  return <StrategyClient />;
}
