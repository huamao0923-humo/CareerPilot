import type { OvertimeLevel, SalaryKind } from '@careerpilot/shared';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { guaranteedAnnual, totalAnnual } from '@/lib/compensation';
import { formatMoney } from '@/lib/format';
import { OVERTIME_LABEL, SALARY_KIND_LABEL } from '@/lib/labels';
import { parseNumber, type Draft, type Errors } from './draft';
import { Choices, Field } from './Field';

interface SalaryFieldsProps {
  value: Draft['salary'];
  onChange: (patch: Partial<Draft['salary']>) => void;
  errors: Errors;
  years: number[];
}

const KINDS = Object.entries(SALARY_KIND_LABEL) as Array<[SalaryKind, string]>;

type NumberKey =
  | 'baseMonthly'
  | 'guaranteedBonusMonths'
  | 'holidayBonusAnnual'
  | 'variableBonusAnnual'
  | 'stockAnnual'
  | 'yearsExperience';

const PAY_FIELDS: Array<{ id: NumberKey; label: string; hint: string; placeholder: string }> = [
  { id: 'baseMonthly', label: '月底薪（元）', hint: '稅前，不含獎金與加班費', placeholder: '例如 45000' },
  {
    id: 'guaranteedBonusMonths',
    label: '保障年終（月數）',
    hint: '只填合約或公司明訂會給的，可填一位小數',
    placeholder: '例如 1 或 1.5',
  },
  { id: 'holidayBonusAnnual', label: '三節獎金（全年，元）', hint: '春節、端午、中秋合計', placeholder: '例如 6000' },
  {
    id: 'variableBonusAnnual',
    label: '變動獎金與分紅（全年，元）',
    hint: '績效獎金、業績獎金、非保障的年終、分紅',
    placeholder: '例如 50000',
  },
  { id: 'stockAnnual', label: '股票（全年，元）', hint: '一年拿到的股票換算成現值', placeholder: '沒有就填 0' },
];

export function SalaryFields({ value, onChange, errors, years }: SalaryFieldsProps) {
  const numberInput = (id: NumberKey, label: string, hint: string, placeholder: string) => (
    <Field key={id} id={id} label={label} hint={hint} error={errors[id]}>
      {(props) => (
        <Input
          {...props}
          inputMode={id === 'guaranteedBonusMonths' ? 'decimal' : 'numeric'}
          autoComplete="off"
          value={value[id]}
          onChange={(event) => onChange({ [id]: event.target.value })}
          placeholder={placeholder}
        />
      )}
    </Field>
  );

  return (
    <>
      <Choices
        id="kind"
        label="這是哪一種薪資"
        options={KINDS}
        value={value.kind}
        onChange={(kind) => onChange({ kind })}
        error={errors.kind}
        className="grid-cols-2"
      />
      <div className="grid items-start gap-6 sm:grid-cols-2">
        <Field id="year" label="年度" hint="這份薪資適用的年度" error={errors.year}>
          {(props) => (
            <Select {...props} value={value.year} onChange={(event) => onChange({ year: event.target.value })}>
              <option value="" disabled>
                請選擇
              </option>
              {years.map((year) => (
                <option key={year} value={year}>
                  {year} 年
                </option>
              ))}
            </Select>
          )}
        </Field>
        {numberInput('yearsExperience', '相關工作年資（年）', '當時滿幾年就填幾，未滿 1 年填 0', '例如 3')}
        {PAY_FIELDS.map(({ id, label, hint, placeholder }) => numberInput(id, label, hint, placeholder))}
        <Field id="overtime" label="加班頻率" optional>
          {(props) => (
            <Select
              {...props}
              value={value.overtime}
              onChange={(event) => onChange({ overtime: event.target.value as OvertimeLevel | '' })}
            >
              <option value="">不填</option>
              {Object.entries(OVERTIME_LABEL).map(([level, label]) => (
                <option key={level} value={level}>
                  {label}
                </option>
              ))}
            </Select>
          )}
        </Field>
      </div>
      <AnnualPreview value={value} />
    </>
  );
}

function AnnualPreview({ value }: { value: Draft['salary'] }) {
  const base = parseNumber(value.baseMonthly);
  const input = {
    baseMonthly: base,
    guaranteedBonusMonths: parseNumber(value.guaranteedBonusMonths) || 0,
    holidayBonusAnnual: parseNumber(value.holidayBonusAnnual) || 0,
    variableBonusAnnual: parseNumber(value.variableBonusAnnual) || 0,
    stockAnnual: parseNumber(value.stockAnnual) || 0,
  };
  const rows = [
    { label: '保障年薪', formula: '月底薪 ×（12 + 保障年終月數）', amount: guaranteedAnnual(input) },
    { label: '總年薪', formula: '保障年薪 + 三節 + 變動獎金與分紅 + 股票', amount: totalAnnual(input) },
  ];
  return (
    <section aria-labelledby="preview-title" className="rounded-[var(--radius-lg)] bg-accent p-5">
      <h3 id="preview-title" className="text-sm font-semibold">
        換算成年薪
      </h3>
      <dl className="mt-3 grid gap-4 sm:grid-cols-2">
        {rows.map(({ label, formula, amount }) => (
          <div key={label}>
            <dt className="text-sm">{label}</dt>
            <dd className="mt-1 text-xl font-bold break-words tabular-nums">
              {base ? formatMoney(amount) : '填月底薪後顯示'}
            </dd>
            <dd className="mt-1 text-xs text-muted-foreground">{formula}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 text-xs text-muted-foreground">
        還沒填的項目先以 0 計算。數字和你想的不同時，請檢查是否多打或少打一個 0。
      </p>
    </section>
  );
}
