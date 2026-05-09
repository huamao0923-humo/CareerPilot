export interface IndustryData {
  industry: string;
  avgSalary: number;
  count: number;
}

export interface ScatterPoint {
  x: number;
  y: number;
  company?: string;
  jobTitle?: string;
}

export interface CompareData {
  companyId: number;
  companyName: string;
  avgSalary: number;
  reviewCount: number;
}
