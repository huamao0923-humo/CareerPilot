export const PostType = {
  INTERVIEW: 'INTERVIEW',
  WORK: 'WORK',
} as const;
export type PostType = typeof PostType[keyof typeof PostType];

export const InterviewStatus = {
  PASS: 'PASS',
  FAIL: 'FAIL',
  PENDING: 'PENDING',
} as const;
export type InterviewStatus = typeof InterviewStatus[keyof typeof InterviewStatus];
