import type { DepartmentCategoryCode } from '@careerpilot/shared';

/** 部門的 14 個通用類別與對應職務；順序即顯示順序。roleSlugs 必須存在於 job-roles.data.ts。 */
export const DEPARTMENT_CATEGORIES: ReadonlyArray<{
  code: DepartmentCategoryCode;
  name: string;
  roleSlugs: string[];
}> = [
  {
    code: 'BIZ',
    name: '事業群與產品線',
    roleSlugs: [],
  },
  {
    code: 'RND',
    name: '研發與技術',
    roleSlugs: [
      'ic-design-engineer',
      'hardware-engineer',
      'firmware-engineer',
      'electrical-engineer',
      'mechanical-engineer',
      'software-engineer',
      'data-scientist',
      'industrial-designer',
      'process-engineer',
    ],
  },
  {
    code: 'MFG',
    name: '製造與工程維修',
    roleSlugs: [
      'process-engineer',
      'equipment-engineer',
      'industrial-engineer',
      'production-operator',
      'maintenance-technician',
    ],
  },
  {
    code: 'OPS',
    name: '營運與現場服務',
    roleSlugs: ['bank-teller', 'retail-sales', 'food-service-staff'],
  },
  {
    code: 'QAS',
    name: '品質與安全',
    roleSlugs: ['quality-engineer', 'qa-engineer'],
  },
  {
    code: 'SCM',
    name: '採購與供應鏈',
    roleSlugs: [
      'purchasing-specialist',
      'warehouse-staff',
      'shipping-specialist',
    ],
  },
  {
    code: 'SAL',
    name: '業務與客戶服務',
    roleSlugs: [
      'sales-representative',
      'customer-service',
      'field-application-engineer',
      'wealth-advisor',
      'insurance-agent',
    ],
  },
  {
    code: 'MKT',
    name: '行銷、品牌與公關',
    roleSlugs: [
      'marketing-specialist',
      'digital-marketing',
      'public-relations',
      'editor',
      'graphic-designer',
    ],
  },
  {
    code: 'ITD',
    name: '資訊、數據與資安',
    roleSlugs: [
      'software-engineer',
      'frontend-engineer',
      'backend-engineer',
      'mobile-engineer',
      'data-engineer',
      'data-scientist',
      'devops-engineer',
      'mis-engineer',
      'ui-ux-designer',
      'product-manager',
      'project-manager',
    ],
  },
  {
    code: 'FIN',
    name: '財務、會計與投資',
    roleSlugs: ['accountant', 'financial-analyst'],
  },
  {
    code: 'HRA',
    name: '人力資源與培訓',
    roleSlugs: ['human-resources'],
  },
  {
    code: 'LGR',
    name: '法務、法遵、稽核與風險',
    roleSlugs: ['legal-specialist', 'lawyer', 'risk-specialist', 'auditor'],
  },
  {
    code: 'STR',
    name: '經營策略與永續',
    roleSlugs: ['executive-assistant', 'project-manager'],
  },
  {
    code: 'ADM',
    name: '行政、廠務與職安環保',
    roleSlugs: [
      'administrative-assistant',
      'general-affairs',
      'ehs-specialist',
    ],
  },
];
