import type {
  AdminCompany,
  AdminMember,
  AdminQaPost,
  AdminReport,
  AdminSubmission,
  AuthorAction,
  CompanyDetail,
  CompanySearchItem,
  CreateAnswer,
  CreateQuestion,
  CreateReport,
  CreateSubmission,
  CreateWorkplace,
  EditCompany,
  LoginInput,
  LoginMethods,
  LoginProvider,
  Me,
  MemberAction,
  ModerationAction,
  MyExperience,
  MyProfile,
  MyProgress,
  MyQaPost,
  MySubmission,
  MyWorkplace,
  Paginated,
  ProgressReview,
  ProgressReviewResult,
  QaAction,
  RegisteredCompanyItem,
  RoleDetail,
  RoleItem,
  SaveExperience,
  SaveProfile,
  SaveProgress,
  SaveWorkplace,
  SignupInput,
  SubmissionStatus,
} from '@careerpilot/shared';
import { toApiRequestError } from './api-error';

async function request<T>(
  method: string,
  path: string,
  body?: unknown,
  signal?: AbortSignal,
): Promise<T> {
  const res = await fetch(`/api${path}`, {
    method,
    signal,
    ...(body !== undefined && {
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
    }),
  });
  if (!res.ok) throw await toApiRequestError(res);
  return (res.status === 204 ? undefined : await res.json()) as T;
}

function query(params: Record<string, string | number | undefined>): string {
  const entries = Object.entries(params).filter(([, value]) => value !== undefined);
  return new URLSearchParams(entries.map(([key, value]) => [key, String(value)])).toString();
}

/** 瀏覽器端唯一的 API 入口。失敗時拋出 ApiRequestError，用 readableError 轉成訊息。 */
export const api = {
  session: () => request<{ user: Me | null }>('GET', '/auth/session'),
  login: (input: LoginInput) => request<{ user: Me }>('POST', '/auth/login', input),
  signup: (input: SignupInput) => request<{ user: Me }>('POST', '/auth/signup', input),
  logout: () => request<void>('POST', '/auth/logout'),
  completeSignup: (email: string) => request<{ user: Me }>('POST', '/auth/oauth/complete', { email }),
  forgotPassword: (email: string) =>
    request<{ message: string }>('POST', '/auth/forgot-password', { email }),
  resetPassword: (input: { token: string; password: string }) =>
    request<{ message: string }>('POST', '/auth/reset-password', input),
  verifyEmail: (token: string) =>
    request<{ message: string }>('POST', '/auth/verify-email', { token }),
  resendVerification: () => request<{ sent: boolean }>('POST', '/me/verify-email'),

  saveProfile: (input: SaveProfile) => request<MyProfile>('PUT', '/me/profile', input),
  addExperience: (input: SaveExperience) => request<MyExperience>('POST', '/me/experiences', input),
  updateExperience: (id: number, input: SaveExperience) =>
    request<MyExperience>('PUT', `/me/experiences/${id}`, input),
  deleteExperience: (id: number) => request<void>('DELETE', `/me/experiences/${id}`),
  /** 沒有設定密碼的帳號不用傳 */
  deleteMe: (password?: string) => request<void>('DELETE', '/me', { password }),
  unlinkLogin: (provider: LoginProvider) => request<LoginMethods>('DELETE', `/me/login-methods/${provider}`),
  mySubmissions: () => request<MySubmission[]>('GET', '/me/submissions'),
  confirmSubmission: (id: number) =>
    request<MySubmission>('POST', `/me/submissions/${id}/confirm`),
  deleteSubmission: (id: number) => request<void>('DELETE', `/me/submissions/${id}`),
  createProgress: (input: SaveProgress) => request<MyProgress>('POST', '/me/progress', input),
  updateProgress: (id: number, input: SaveProgress) =>
    request<MyProgress>('PUT', `/me/progress/${id}`, input),
  deleteProgress: (id: number) => request<void>('DELETE', `/me/progress/${id}`),
  createWorkplace: (input: CreateWorkplace) => request<MyWorkplace>('POST', '/me/workplace', input),
  saveWorkplace: (companyId: number, input: SaveWorkplace) =>
    request<MyWorkplace>('PUT', `/me/workplace/${companyId}`, input),
  deleteWorkplace: (companyId: number) => request<void>('DELETE', `/me/workplace/${companyId}`),

  searchCompanies: (q: string, signal?: AbortSignal) =>
    request<CompanySearchItem[]>('GET', `/companies/search?${query({ q })}`, undefined, signal),
  searchRegister: (q: string, signal?: AbortSignal) =>
    request<RegisteredCompanyItem[]>('GET', `/companies/register?${query({ q })}`, undefined, signal),
  company: (id: number) => request<CompanyDetail>('GET', `/companies/${id}`),
  roles: () => request<RoleItem[]>('GET', '/roles'),
  role: (slug: string) => request<RoleDetail>('GET', `/roles/${slug}`),
  createSubmission: (input: CreateSubmission) =>
    request<MySubmission>('POST', '/submissions', input),
  createQuestion: (slug: string, input: CreateQuestion) =>
    request<MyQaPost>('POST', `/roles/${slug}/questions`, input),
  createAnswer: (slug: string, input: CreateAnswer) =>
    request<MyQaPost>('POST', `/roles/${slug}/answers`, input),
  deleteQaPost: (id: number) => request<void>('DELETE', `/me/qa/${id}`),
  createReport: (input: CreateReport) => request<{ received: true }>('POST', '/reports', input),

  adminSubmissions: (params: { status?: SubmissionStatus; page?: number; limit?: number }) =>
    request<Paginated<AdminSubmission>>('GET', `/admin/submissions?${query(params)}`),
  moderate: (id: number, input: ModerationAction) =>
    request<AdminSubmission>('POST', `/admin/submissions/${id}/actions`, input),
  adminReports: (params: { status?: AdminReport['status']; page?: number }) =>
    request<Paginated<AdminReport>>('GET', `/admin/reports?${query(params)}`),
  resolveReport: (id: number, resolution: string) =>
    request<AdminReport>('POST', `/admin/reports/${id}/resolve`, { resolution }),
  moderateQa: (id: number, input: QaAction) =>
    request<AdminQaPost>('POST', `/admin/qa/${id}/actions`, input),
  reviewProgress: (input: ProgressReview) =>
    request<ProgressReviewResult>('POST', '/admin/progress/actions', input),
  reviewWorkplace: (input: ProgressReview) =>
    request<ProgressReviewResult>('POST', '/admin/workplace/actions', input),
  editCompany: (id: number, input: EditCompany) =>
    request<AdminCompany>('PATCH', `/admin/companies/${id}`, input),
  activateCompany: (id: number) => request<AdminCompany>('POST', `/admin/companies/${id}/activate`),
  mergeCompany: (id: number, targetId: number) =>
    request<AdminCompany>('POST', `/admin/companies/${id}/merge`, { targetId }),
  actOnMember: (id: number, input: MemberAction) =>
    request<AdminMember>('POST', `/admin/members/${id}/actions`, input),
  actOnAuthor: (input: AuthorAction) =>
    request<{ suspended: boolean }>('POST', '/admin/authors/actions', input),
};
