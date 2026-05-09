export interface Company {
  id: number;
  name: string;
  taxId?: string;
  industry?: string;
  capital?: number;
  address?: string;
  websiteUrl?: string;
  stockCode?: string;
  logoUrl?: string;
  reviewCount: number;
}

export interface CompanyStats {
  avgSalary: number;
  avgBonus: number;
  passRate: number;
  overallRating: number;
  salaryDataPoints: number;
  ratings: {
    environment: number;
    hr: number;
    interview: number;
    workload: number;
    overtime: number;
    atmosphere: number;
    manager: number;
  };
}

export interface CompanyDetail extends Company {
  stats?: CompanyStats;
  interviews: CompanyPost[];
  workShares: CompanyPost[];
}

export interface CompanyPost {
  id: number;
  type: 'INTERVIEW' | 'WORK';
  salary: number;
  salaryUnit: string;
  createdAt: string;
  interviewExperience?: string;
  workContent?: string;
  jobTitle?: string;
  city?: string;
  department?: string;
  user?: { nickname: string };
}

export interface CompanyListParams {
  page?: number;
  limit?: number;
  industry?: string;
  keyword?: string;
}

export interface CompanyListResponse {
  data: Company[];
  meta: {
    total: number;
    page: number;
    lastPage: number;
    limit: number;
  };
}
