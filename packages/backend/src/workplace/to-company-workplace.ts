import type {
  CompanyWorkplace,
  WorkplaceAnswer,
  WorkplaceQuestion,
} from '@careerpilot/shared';
import { WORKPLACE_ANSWERS, WORKPLACE_QUESTIONS } from '../common/enums';
import {
  DETAIL_MIN_PEOPLE,
  sampleBand,
  share,
  sum,
} from '../progress/to-progress-stats';

const MIN_PEOPLE = 3;

/** 同一題中回答相同的人數；每人只算一次 */
export interface AnswerTally {
  question: WorkplaceQuestion;
  answer: WorkplaceAnswer;
  people: number;
}

/** 每題各自計算人數；未達門檻的題目不出現，不透露目前幾人 */
export function toCompanyWorkplace(
  allTallies: AnswerTally[],
): CompanyWorkplace {
  return {
    questions: WORKPLACE_QUESTIONS.flatMap((question) => {
      const tallies = allTallies.filter((tally) => tally.question === question);
      const total = sum(tallies);
      if (total < MIN_PEOPLE) return [];
      const having = (answer: WorkplaceAnswer) =>
        tallies.filter((tally) => tally.answer === answer);
      let people = 0;
      return {
        question,
        sample: sampleBand(total),
        typical: WORKPLACE_ANSWERS.find((answer) => {
          people += sum(having(answer));
          return people >= total / 2;
        })!,
        shares:
          total < DETAIL_MIN_PEOPLE
            ? null
            : WORKPLACE_ANSWERS.map((answer) => ({
                answer,
                percent: share(having(answer), total),
              })),
      };
    }),
  };
}
