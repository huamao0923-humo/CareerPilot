import { toCompanyDepartments } from './to-company-departments';

it('依固定順序分組，未歸類排最後，不含審核用欄位', () => {
  const source = {
    status: 'CURRENT' as const,
    asOf: null,
    readAt: '2026-01-01',
    sourceUrl: 'https://example.test',
    note: null,
  };
  expect(
    toCompanyDepartments(
      {
        ...source,
        departments: [
          { name: '未歸類處', categories: [], needsReview: true },
          {
            name: '人資與法務處',
            categories: ['LGR', 'HRA'],
            needsReview: false,
          },
          { name: '法務處', categories: ['LGR'], needsReview: false },
        ],
      },
      [
        { slug: 'lawyer', name: '律師' },
        { slug: 'legal-specialist', name: '法務' },
      ],
    ),
  ).toEqual({
    ...source,
    groups: [
      {
        category: { code: 'HRA', name: '人力資源與培訓' },
        departments: ['人資與法務處'],
        relatedRoles: [],
      },
      {
        category: { code: 'LGR', name: '法務、法遵、稽核與風險' },
        departments: ['人資與法務處', '法務處'],
        relatedRoles: [
          { slug: 'legal-specialist', name: '法務' },
          { slug: 'lawyer', name: '律師' },
        ],
      },
      { category: null, departments: ['未歸類處'], relatedRoles: [] },
    ],
  });
});
