'use client';

import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import type { ProgressOutcome, ProgressStage, RoleItem } from '@careerpilot/shared';
import { Choices, Field } from '@/app/share/Field';
import { CompanyPicker, type CompanyChoice } from '@/components/company/CompanyPicker';
import { RolePicker } from '@/components/role/RolePicker';
import { api } from '@/lib/api';
import { emptyProgress, PROGRESS_OUTCOME_LABEL, PROGRESS_STAGE_LABEL } from '@/lib/progress';
import { buildHref } from '@/lib/search-params';
import { ProgressForm } from '../ProgressForm';

const STAGES = Object.entries(PROGRESS_STAGE_LABEL) as Array<[ProgressStage, string]>;
const OUTCOMES = Object.keys(PROGRESS_OUTCOME_LABEL) as ProgressOutcome[];

interface NewProgressProps {
  company: CompanyChoice | null;
  roleSlug: string | null;
  roles: RoleItem[];
  today: string;
  emailVerified: boolean;
}

export function NewProgress({ company, roleSlug, roles, today, emailVerified }: NewProgressProps) {
  const router = useRouter();
  return (
    <ProgressForm
      initial={emptyProgress(company, roleSlug)}
      today={today}
      outcomes={OUTCOMES}
      emailVerified={emailVerified}
      submitLabel="儲存紀錄"
      returnTo={(draft) =>
        buildHref('/progress/new', { company: draft.company?.id ?? undefined, role: draft.roleSlug ?? undefined })
      }
      onSave={async (input) => {
        await api.createProgress(input);
        toast.success('已儲存紀錄');
        // 進下一關時，清單最上方會問要不要接著記下一關
        router.replace('/progress');
      }}
    >
      {({ draft, update, errors }) => (
        <>
          <Field
            id="company"
            label="公司"
            hint={
              draft.company?.id === null
                ? '會先記在你的紀錄裡；同意計入統計並通過審核後，才會加入公司清單。'
                : '先輸入公司名稱再從清單選擇；找不到時，點清單最下面的「新增」。'
            }
            error={errors.company}
          >
            {(props) => (
              <CompanyPicker
                {...props}
                allowNew
                value={draft.company}
                onChange={(value) => update({ company: value })}
              />
            )}
          </Field>
          <Field id="role" label="職稱" hint="選最接近的一項；都不合適時選「其他職稱」。" error={errors.role}>
            {(props) => (
              <RolePicker
                {...props}
                roles={roles}
                value={draft.roleSlug}
                onChange={(value) => update({ roleSlug: value })}
              />
            )}
          </Field>
          <Choices
            id="stage"
            label="哪一關"
            options={STAGES}
            value={draft.stage}
            onChange={(stage) => update({ stage })}
            error={errors.stage}
            className="grid-cols-2 sm:grid-cols-4"
          />
        </>
      )}
    </ProgressForm>
  );
}
