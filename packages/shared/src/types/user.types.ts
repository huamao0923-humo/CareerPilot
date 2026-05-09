export interface User {
  id: number;
  email: string;
  nickname: string;
  t_coins: number;
  role?: string;
  jobTitle?: string;
  companyName?: string;
  createdAt?: string;
  yearsOfExperience?: number;
  currentJobTenure?: number;
}
