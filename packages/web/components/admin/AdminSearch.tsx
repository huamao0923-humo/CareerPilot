import { FilterForm } from '@/components/blocks/FilterForm';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface AdminSearchProps {
  path: string;
  label: string;
  q: string;
  /** 搜尋時要保留的分頁籤條件 */
  keep: Record<string, string | undefined>;
}

/** 後台清單的關鍵字搜尋 */
export function AdminSearch({ path, label, q, keep }: AdminSearchProps) {
  return (
    <FilterForm
      action={path}
      values={{ q, ...keep }}
      submitLabel="搜尋"
      className="mb-5 grid gap-3 sm:grid-cols-[minmax(0,24rem)_auto] sm:items-end sm:justify-start"
    >
      {Object.entries(keep).map(([name, value]) => (
        <input key={name} type="hidden" name={name} defaultValue={value ?? ''} />
      ))}
      <div className="space-y-2">
        <Label htmlFor="admin-q">{label}</Label>
        <Input id="admin-q" name="q" type="search" maxLength={50} defaultValue={q} enterKeyHint="search" />
      </div>
    </FilterForm>
  );
}
