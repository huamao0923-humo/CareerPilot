// src/posts/post.enum.ts

export enum PostType {
  INTERVIEW = 'INTERVIEW',
  WORK = 'WORK',
}

export enum InterviewStatus {
  PASS = 'PASS',      // 錄取
  FAIL = 'FAIL',      // 感謝狀
  PENDING = 'PENDING' // 無聲卡 / 等待中
}