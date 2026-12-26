import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

interface ControlProps {
  id: string;
  required: boolean;
  'aria-invalid': boolean;
  'aria-describedby': string | undefined;
}

interface FieldProps {
  id: string;
  label: string;
  optional?: boolean;
  hint?: React.ReactNode;
  error?: string;
  children: (props: ControlProps) => React.ReactNode;
}

function describedBy(id: string, hint: React.ReactNode, error?: string) {
  return [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined;
}

export function Field({ id, label, optional = false, hint, error, children }: FieldProps) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id}>
        {label}
        {optional && <Optional />}
      </Label>
      {children({
        id,
        required: !optional,
        'aria-invalid': Boolean(error),
        'aria-describedby': describedBy(id, hint, error),
      })}
      <Notes id={id} hint={hint} error={error} />
    </div>
  );
}

interface FieldGroupProps extends Omit<FieldProps, 'children'> {
  role?: 'radiogroup';
  children: React.ReactNode;
}

/** 由多個控制項組成的欄位，例如單選或年月。 */
export function FieldGroup({ id, label, optional, hint, error, role, children }: FieldGroupProps) {
  return (
    <fieldset
      id={id}
      role={role}
      aria-invalid={error ? true : undefined}
      aria-describedby={describedBy(id, hint, error)}
      className="min-w-0 space-y-2"
    >
      <legend className="mb-2 text-sm leading-none font-semibold">
        {label}
        {optional && <Optional />}
      </legend>
      {children}
      <Notes id={id} hint={hint} error={error} />
    </fieldset>
  );
}

function Optional() {
  return <span className="font-normal text-muted-foreground">（選填）</span>;
}

function Notes({ id, hint, error }: { id: string; hint?: React.ReactNode; error?: string }) {
  return (
    <>
      {hint && (
        <p id={`${id}-hint`} className="text-xs leading-relaxed text-muted-foreground">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="text-sm font-medium text-destructive">
          {error}
        </p>
      )}
    </>
  );
}

interface ChoicesProps<T extends string> {
  id: string;
  label: string;
  hint?: React.ReactNode;
  error?: string;
  options: Array<[value: T, label: string]>;
  value: T | '';
  onChange: (value: T) => void;
  className?: string;
}

/** 原生單選鈕，方向鍵切換由瀏覽器處理。 */
export function Choices<T extends string>({
  id,
  options,
  value,
  onChange,
  className,
  ...group
}: ChoicesProps<T>) {
  return (
    <FieldGroup id={id} role="radiogroup" {...group}>
      <div className={cn('grid gap-2', className)}>
        {options.map(([option, label]) => (
          <label key={option} className="relative cursor-pointer">
            <input
              type="radio"
              name={id}
              value={option}
              required
              checked={value === option}
              onChange={() => onChange(option)}
              className="peer absolute inset-0 size-full cursor-pointer opacity-0"
            />
            <span className="flex h-full min-h-11 items-center justify-center rounded-[var(--radius)] border border-input bg-card px-2 py-2 text-center text-sm font-medium peer-checked:border-primary peer-checked:bg-accent peer-checked:font-semibold peer-checked:text-accent-foreground peer-checked:ring-1 peer-checked:ring-primary peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring">
              {label}
            </span>
          </label>
        ))}
      </div>
    </FieldGroup>
  );
}
