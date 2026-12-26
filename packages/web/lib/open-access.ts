import type { Overview } from '@careerpilot/shared';

/** 免費開放到何時；快取可能晚幾分鐘更新，已經過期就當成沒有開放 */
export function openAccessUntil(overview: Overview | null): string | null {
  const until = overview?.openAccessUntil;
  return until && new Date(until) > new Date() ? until : null;
}
