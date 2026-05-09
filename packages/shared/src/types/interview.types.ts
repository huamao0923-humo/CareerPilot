export interface Interview {
  id: number;
  companyId: number;
  company: { id: number; name: string };
  userId?: number;
  jobTitle: string;
  city: string;
  interviewDate?: string;
  interviewStatus: string;
  salary: number;
  salaryUnit: string;
  bonusAmount?: number;
  yearEndBonusAmount?: number;
  salaryStructure?: Record<string, unknown>;
  interviewExperience: string;
  advice?: string;
  environmentRating: number;
  hrRating: number;
  interviewContentRating: number;
  replyEfficiencyRating: number;
  futureDevelopmentRating: number;
  createdAt: string;
  updatedAt: string;
}
