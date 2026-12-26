import type { CompanySearchItem } from '@careerpilot/shared';

export function CompanyOption({ company }: { company: CompanySearchItem }) {
  return (
    <span className="flex items-baseline justify-between gap-3">
      <span className="min-w-0">
        <span className="font-medium text-foreground">{company.shortName ?? company.name}</span>
        {company.shortName && (
          <span className="block truncate text-xs text-muted-foreground">{company.name}</span>
        )}
        {company.matchedDepartment && (
          <span className="block text-xs break-words text-muted-foreground">部門：{company.matchedDepartment}</span>
        )}
      </span>
      <span className="shrink-0 text-xs tabular-nums text-muted-foreground">
        {[company.stockCode, company.industry].filter(Boolean).join('　')}
      </span>
    </span>
  );
}
