export interface WorkShare {
  id: number;
  companyId: number;
  company: { id: number; name: string };
  userId?: number;
  jobTitle: string;
  department?: string;
  departmentSize?: string;
  city: string;
  startDate?: string;
  workYearsAtCompany?: number;
  totalWorkYears?: number;
  salary: number;
  salaryUnit: string;
  bonusAmount?: number;
  yearEndBonusAmount?: number;
  salaryStructure?: Record<string, unknown>;
  workContent: string;
  advice?: string;
  environmentRating: number;
  workloadRating: number;
  overtimeRating: number;
  teamAtmosphereRating: number;
  managerStyleRating: number;
  futureDevelopmentRating: number;
  createdAt: string;
  updatedAt: string;
}
