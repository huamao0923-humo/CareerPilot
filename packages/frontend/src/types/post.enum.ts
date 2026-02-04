// src/types/post.enum.ts

// 1. 定義常數物件 (作為值使用)
export const PostType = {
  INTERVIEW: 'INTERVIEW',
  WORK: 'WORK',
} as const;

// 2. 定義同名型別 (作為 Type 使用)
export type PostType = typeof PostType[keyof typeof PostType];


// 同樣處理 InterviewStatus
export const InterviewStatus = {
  PASS: 'PASS',
  FAIL: 'FAIL',
  OFFER: 'OFFER',
  REJECT: 'REJECT',
  WAITING: 'WAITING',
} as const;

export type InterviewStatus = typeof InterviewStatus[keyof typeof InterviewStatus];