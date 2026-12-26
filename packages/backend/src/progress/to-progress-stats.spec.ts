import type { WaitBand } from '@careerpilot/shared';
import {
  type OutcomeTally,
  toProgressStats,
  toSalaryTiming,
} from './to-progress-stats';

const tally = (
  waitBand: WaitBand,
  people: number,
  override: Partial<OutcomeTally> = {},
): OutcomeTally => ({
  phase: 'INTERVIEW',
  outcome: 'OFFER',
  waitBand,
  people,
  ...override,
});
const typicalWait = (...tallies: OutcomeTally[]) =>
  toProgressStats(tallies, 'INTERVIEW', 3)?.typicalWait;

describe('toProgressStats', () => {
  it('未達人數為 null，其他階段的人不算進來', () => {
    const tallies = [tally('D7', 2), tally('D7', 9, { phase: 'APPLICATION' })];
    expect(toProgressStats(tallies, 'INTERVIEW', 3)).toBeNull();
    expect(toProgressStats([], 'INTERVIEW', 3)).toBeNull();
  });

  it('中位數所在的級距，偶數取較低者，與輸入順序無關', () => {
    expect(typicalWait(tally('OVER_30', 2), tally('D7', 2))).toBe('D7');
    expect(typicalWait(tally('OVER_30', 2), tally('D14', 1))).toBe('OVER_30');
    expect(typicalWait(tally('D30', 1), tally('D7', 1), tally('D14', 1))).toBe(
      'D14',
    );
  });

  it.each([
    [3, '3-4'],
    [4, '3-4'],
    [5, '5-9'],
    [9, '5-9'],
    [10, '10-19'],
    [19, '10-19'],
    [20, '20+'],
  ])('%i 人的級距為 %s，滿 5 人才有比例', (people, sample) => {
    const stats = toProgressStats([tally('D7', people)], 'INTERVIEW', 3)!;
    expect(stats.sample).toBe(sample);
    expect(stats.waitShares === null).toBe(people < 5);
    expect(stats.outcomeShares === null).toBe(people < 5);
  });

  it('比例四捨五入到 10%，占比太小與沒有人的都是 0', () => {
    const stats = toProgressStats(
      [
        tally('D7', 24),
        tally('D14', 15, { outcome: 'REJECTED' }),
        tally('OVER_30', 1, { outcome: 'NO_REPLY' }),
      ],
      'INTERVIEW',
      5,
    )!;
    expect(stats.waitShares).toEqual([
      { band: 'D7', percent: 60 },
      { band: 'D14', percent: 40 },
      { band: 'D30', percent: 0 },
      { band: 'OVER_30', percent: 0 },
    ]);
    expect(stats.outcomeShares).toEqual([
      { outcome: 'ADVANCED', percent: 0 },
      { outcome: 'OFFER', percent: 60 },
      { outcome: 'REJECTED', percent: 40 },
      { outcome: 'NO_REPLY', percent: 0 },
    ]);
  });
});

it('toSalaryTiming 滿 5 人回答才有', () => {
  expect(toSalaryTiming([{ timing: 'JOB_POST', people: 4 }])).toBeNull();
  expect(
    toSalaryTiming([
      { timing: 'JOB_POST', people: 3 },
      { timing: 'WITH_OFFER', people: 2 },
    ]),
  ).toEqual({
    sample: '5-9',
    shares: [
      { timing: 'JOB_POST', percent: 60 },
      { timing: 'BEFORE_INTERVIEW', percent: 0 },
      { timing: 'DURING_INTERVIEW', percent: 0 },
      { timing: 'WITH_OFFER', percent: 40 },
    ],
  });
});
