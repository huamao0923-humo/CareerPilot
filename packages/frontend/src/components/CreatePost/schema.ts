import { z } from 'zod';

// 共用欄位（INTERVIEW / WORK 都會驗證）
const baseFields = {
  companyName: z.string().min(1, '請選擇或輸入公司名稱'),
  industry: z.string().min(1, '請選擇產業分類'),
  city: z.string().min(1, '請選擇工作地點'),
  department: z.string().min(1, '請填寫應徵/所屬部門'),
  salary: z.coerce.number().min(0, '薪資不可為負'),
  advice: z
    .string()
    .refine((s) => s.length === 0 || s.length >= 150, {
      message: '建議內容若填寫請至少 150 字',
    }),
};

export const interviewSchema = z
  .object({
    ...baseFields,
    type: z.literal('INTERVIEW'),
    jobTitle: z.string().min(1, '請填寫應徵職務'),
    interviewDate: z.string().min(1, '請選擇面試年月'),
    interviewExperience: z.string().min(200, '面試過程請至少填寫 200 字'),
    interviewStatus: z.enum(['PASSED', 'FAILED', 'WAITING']),
  })
  // 寬鬆放行其他 form values 欄位（workContent, departmentSize 等不需驗證）
  .passthrough();

export const workSchema = z
  .object({
    ...baseFields,
    type: z.literal('WORK'),
    departmentSize: z.string().min(1, '請選擇部門人數'),
    startDate: z.string().min(1, '請選擇到職年月'),
    workContent: z.string().min(200, '工作內容請至少填寫 200 字'),
  })
  .passthrough();

export const postSchema = z.discriminatedUnion('type', [interviewSchema, workSchema]);

export type SubmittedPost = z.infer<typeof postSchema>;
