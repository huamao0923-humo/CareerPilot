import type {
  CompanyProgress,
  ProgressPhase,
  ProgressStats,
  SampleBand,
  WaitBand,
} from '@careerpilot/shared';
import { WAIT_BANDS } from '../common/enums';

/** 公司滿 3 人才有約略的等待時間 */
export const WAIT_MIN_PEOPLE = 3;
/** 比例、公司加職務、同產業與薪資揭露時機都要滿 5 人 */
export const DETAIL_MIN_PEOPLE = 5;

type Outcome = NonNullable<ProgressStats['outcomeShares']>[number]['outcome'];
type Timing = NonNullable<
  CompanyProgress['salaryTiming']
>['shares'][number]['timing'];

const OUTCOMES: Outcome[] = ['ADVANCED', 'OFFER', 'REJECTED', 'NO_REPLY'];
const TIMINGS: Timing[] = [
  'JOB_POST',
  'BEFORE_INTERVIEW',
  'DURING_INTERVIEW',
  'WITH_OFFER',
];

/** 某個階段中，結果與等待級距都相同的人數；每人只算一次 */
export interface OutcomeTally {
  phase: ProgressPhase;
  outcome: Outcome;
  waitBand: WaitBand;
  people: number;
}
/** part 為這筆回報所屬的較小範圍：公司分成職務，同產業分成公司 */
export interface PartTally extends OutcomeTally {
  part: number;
}
export interface TimingTally {
  timing: Timing;
  people: number;
}

/** 未達 minPeople 時為 null，不透露目前幾人 */
export function toProgressStats(
  allTallies: OutcomeTally[],
  phase: ProgressPhase,
  minPeople: number,
): ProgressStats | null {
  const tallies = allTallies.filter((tally) => tally.phase === phase);
  const total = sum(tallies);
  if (total < minPeople) return null;
  const detailed = total >= DETAIL_MIN_PEOPLE;
  return {
    phase,
    sample: sampleBand(total),
    typicalWait: medianBand(tallies, total),
    waitShares: detailed
      ? WAIT_BANDS.map((band) => ({
          band,
          percent: share(
            tallies.filter(({ waitBand }) => waitBand === band),
            total,
          ),
        }))
      : null,
    outcomeShares: detailed
      ? OUTCOMES.map((outcome) => ({
          outcome,
          percent: share(
            tallies.filter((tally) => tally.outcome === outcome),
            total,
          ),
        }))
      : null,
  };
}

/** 滿 5 人、可以公開比例的較小範圍 */
export function detailedParts(
  tallies: PartTally[],
  phase: ProgressPhase,
): number[] {
  const inPhase = tallies.filter((tally) => tally.phase === phase);
  return [...new Set(inPhase.map(({ part }) => part))].filter(
    (part) =>
      sum(inPhase.filter((tally) => tally.part === part)) >= DETAIL_MIN_PEOPLE,
  );
}

/**
 * 大範圍的統計減去已公開的小範圍，就是剩下的人。
 * 剩 1 到 4 人時推得出他們的內容，兩者不能同時公開。
 */
export function leavesFew(
  whole: PartTally[],
  shownParts: number[],
  phase: ProgressPhase,
): boolean {
  const rest = sum(
    whole.filter(
      (tally) => tally.phase === phase && !shownParts.includes(tally.part),
    ),
  );
  return rest > 0 && rest < DETAIL_MIN_PEOPLE;
}

export function toSalaryTiming(
  tallies: TimingTally[],
): CompanyProgress['salaryTiming'] {
  const total = sum(tallies);
  if (total < DETAIL_MIN_PEOPLE) return null;
  return {
    sample: sampleBand(total),
    shares: TIMINGS.map((timing) => ({
      timing,
      percent: share(
        tallies.filter((tally) => tally.timing === timing),
        total,
      ),
    })),
  };
}

export function sum(tallies: Array<{ people: number }>): number {
  return tallies.reduce((total, { people }) => total + people, 0);
}

/** 四捨五入到 10%。沒有人選的也列為 0，才不會與四捨五入成 0 的分得出來 */
export function share(
  tallies: Array<{ people: number }>,
  total: number,
): number {
  return Math.round((sum(tallies) / total) * 10) * 10;
}

/** 偶數取較低者 */
function medianBand(tallies: OutcomeTally[], total: number): WaitBand {
  let people = 0;
  return WAIT_BANDS.find((band) => {
    people += sum(tallies.filter(({ waitBand }) => waitBand === band));
    return people >= total / 2;
  })!;
}

export function sampleBand(people: number): SampleBand {
  if (people < 5) return '3-4';
  if (people < 10) return '5-9';
  if (people < 20) return '10-19';
  return '20+';
}
