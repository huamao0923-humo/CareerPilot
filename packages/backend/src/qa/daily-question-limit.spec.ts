import { dailyQuestionLimit } from './daily-question-limit';

describe('提問的收件上限', () => {
  const original = process.env.QA_DAILY_QUESTIONS;
  afterEach(() => {
    if (original === undefined) delete process.env.QA_DAILY_QUESTIONS;
    else process.env.QA_DAILY_QUESTIONS = original;
  });

  it.each([
    [undefined, 20],
    [' ', 20],
    ['0', 0],
    ['5', 5],
  ])('%s → %i', (value, expected) => {
    if (value === undefined) delete process.env.QA_DAILY_QUESTIONS;
    else process.env.QA_DAILY_QUESTIONS = value;
    expect(dailyQuestionLimit()).toBe(expected);
  });

  it.each(['-1', '1.5', '很多'])('「%s」直接拋錯', (value) => {
    process.env.QA_DAILY_QUESTIONS = value;
    expect(() => dailyQuestionLimit()).toThrow('QA_DAILY_QUESTIONS');
  });
});
