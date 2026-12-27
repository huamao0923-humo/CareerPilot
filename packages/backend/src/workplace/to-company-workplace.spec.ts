import type { WorkplaceAnswer, WorkplaceQuestion } from '@careerpilot/shared';
import { type AnswerTally, toCompanyWorkplace } from './to-company-workplace';

const tally = (
  answer: WorkplaceAnswer,
  people: number,
  question: WorkplaceQuestion = 'leave',
): AnswerTally => ({ question, answer, people });

describe('toCompanyWorkplace', () => {
  it('未滿 3 人的題目不出現，其他題的人不算進來', () => {
    expect(toCompanyWorkplace([])).toEqual({ questions: [] });
    expect(
      toCompanyWorkplace([
        tally('YES', 2),
        tally('NO', 3, 'mentor'),
      ]).questions.map(({ question }) => question),
    ).toEqual(['mentor']);
  });

  it('3、4 人只有中位數，偶數取較有利者，與輸入順序無關', () => {
    expect(toCompanyWorkplace([tally('NO', 2), tally('YES', 1)])).toEqual({
      questions: [
        { question: 'leave', sample: '3-4', typical: 'NO', shares: null },
      ],
    });
    expect(
      toCompanyWorkplace([tally('NO', 2), tally('YES', 2)]).questions[0],
    ).toMatchObject({ sample: '3-4', typical: 'YES', shares: null });
  });

  it('滿 5 人才有比例，四捨五入到 10%，沒有人選的也列為 0', () => {
    expect(
      toCompanyWorkplace([tally('PARTLY', 4), tally('NO', 2)]).questions[0],
    ).toEqual({
      question: 'leave',
      sample: '5-9',
      typical: 'PARTLY',
      shares: [
        { answer: 'YES', percent: 0 },
        { answer: 'PARTLY', percent: 70 },
        { answer: 'NO', percent: 30 },
      ],
    });
  });

  it('題目依固定順序排列', () => {
    expect(
      toCompanyWorkplace([
        tally('YES', 3, 'bond'),
        tally('YES', 9, 'afterHours'),
      ]).questions.map(({ question }) => question),
    ).toEqual(['afterHours', 'bond']);
  });
});
