import { z } from 'zod';

// 共用基底 schema：公司、產業、工作地點等所有 post 都會帶
export const baseSchema = z.object({
  companyName: z.string().min(1, '請輸入公司名稱'),
  industry: z.string().min(1, '請選擇產業分類'),
  city: z.string().min(1, '請選擇工作地點'),
  salary: z.coerce.number().min(0, '薪資不可為負'),
  salaryUnit: z.enum(['MONTHLY', 'ANNUAL', 'HOUR']),
});

export const interviewSchema = baseSchema.extend({
  type: z.literal('INTERVIEW'),
  interviewExperience: z.string().min(200, '面試過程請至少填寫 200 字'),
  interviewStatus: z.enum(['PASSED', 'FAILED', 'WAITING', 'OFFER_RECEIVED', 'PASS', 'FAIL', 'PENDING', 'OFFER']),
  advice: z
    .string()
    .refine((s) => s.length === 0 || s.length >= 150, {
      message: '建議內容若填寫請至少 150 字',
    }),
});

export const workSchema = baseSchema.extend({
  type: z.literal('WORK'),
  workContent: z.string().min(200, '工作內容請至少填寫 200 字'),
  advice: z
    .string()
    .refine((s) => s.length === 0 || s.length >= 150, {
      message: '建議內容若填寫請至少 150 字',
    }),
});

export const postSchema = z.discriminatedUnion('type', [interviewSchema, workSchema]);

export type PostFormValues = z.infer<typeof postSchema>;
