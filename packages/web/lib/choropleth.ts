export type Level = 1 | 2 | 3 | 4 | 5;

export interface LevelRange {
  level: Level;
  min: number;
  max: number;
}

/**
 * 依大小排序後分成最多五級，每級的行政區數量相近；數值相同的一定同級。
 * 不同的數值少於五個時級數跟著減少，並保留最深的一級。
 */
export function toLevels(values: number[]): LevelRange[] {
  const sorted = [...new Set(values)].sort((a, b) => a - b);
  const count = Math.min(5, sorted.length);
  return Array.from({ length: count }, (_, i) => {
    const group = sorted.slice(
      Math.floor((i * sorted.length) / count),
      Math.floor(((i + 1) * sorted.length) / count),
    );
    return { level: (5 - count + i + 1) as Level, min: group[0], max: group[group.length - 1] };
  });
}

export function levelOf(value: number, ranges: LevelRange[]): Level | undefined {
  return ranges.find(({ min, max }) => value >= min && value <= max)?.level;
}

/** 比較已公布的區域，不含全國；同數值並列。 */
export function regionRank(values: Record<string, number>, region: string): number | null {
  const value = values[region];
  return value == null ? null : 1 + Object.values(values).filter((other) => other > value).length;
}

export function yearChange(value: number, previous: number | undefined) {
  if (!previous || previous < 0) return null;
  return Math.round((value / previous - 1) * 10000) / 100;
}
