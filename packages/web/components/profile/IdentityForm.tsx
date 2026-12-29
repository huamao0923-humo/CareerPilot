'use client';

import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import type { JobStatus, Me, MyProfile, RoleItem } from '@careerpilot/shared';
import { Field } from '@/app/share/Field';
import { FormError } from '@/components/blocks/FormError';
import { useAuth } from '@/components/providers/AuthProvider';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { api } from '@/lib/api';
import { readableError } from '@/lib/api-error';
import { checkIdentity, identityDraft, JOB_STATUS_LABEL, type IdentityDraft } from '@/lib/profile';

const JOB_STATUSES = Object.entries(JOB_STATUS_LABEL) as Array<[JobStatus, string]>;

interface IdentityFormProps {
  user: Me;
  profile: MyProfile;
  roles: RoleItem[];
  cities: readonly string[];
}

export function IdentityForm({ user, profile, roles, cities }: IdentityFormProps) {
  const { setUser } = useAuth();
  const formRef = useRef<HTMLFormElement>(null);
  const [draft, setDraft] = useState(() => identityDraft(profile));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [failure, setFailure] = useState('');
  const [saving, setSaving] = useState(false);
  const categories = [...new Set(roles.map(({ category }) => category))];

  const update = (patch: Partial<IdentityDraft>) => setDraft((current) => ({ ...current, ...patch }));

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const { errors: found, input } = checkIdentity(draft);
    flushSync(() => {
      setErrors(found);
      setFailure('');
    });
    if (Object.keys(found).length > 0) {
      formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
      return;
    }
    setSaving(true);
    try {
      const saved = await api.saveProfile(input);
      setDraft(identityDraft(saved));
      // 導覽列也會顯示暱稱
      setUser({ ...user, nickname: saved.nickname });
      toast.success('已儲存個人身分');
    } catch (cause) {
      setFailure(readableError(cause));
    }
    setSaving(false);
  };

  return (
    <section>
      <h2 className="text-xl font-bold tracking-tight md:text-2xl">個人身分</h2>
      <form
        ref={formRef}
        noValidate
        onSubmit={handleSubmit}
        className="mt-5 space-y-6 rounded-[var(--radius-lg)] border bg-card p-5 md:p-6"
      >
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          <Field id="nickname" label="暱稱" hint="2–20 個字，不會出現在投稿上。" error={errors.nickname}>
            {(props) => (
              <Input
                {...props}
                autoComplete="nickname"
                maxLength={20}
                value={draft.nickname}
                onChange={(event) => update({ nickname: event.target.value })}
              />
            )}
          </Field>
          <Field id="jobStatus" label="目前狀態" optional>
            {(props) => (
              <Select
                {...props}
                value={draft.jobStatus}
                onChange={(event) => update({ jobStatus: event.target.value as JobStatus | '' })}
              >
                <option value="">未填</option>
                {JOB_STATUSES.map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </Select>
            )}
          </Field>
          <Field id="roleSlug" label="職稱" optional>
            {(props) => (
              <Select {...props} value={draft.roleSlug} onChange={(event) => update({ roleSlug: event.target.value })}>
                <option value="">未填</option>
                {categories.map((category) => (
                  <optgroup key={category} label={category}>
                    {roles
                      .filter((role) => role.category === category)
                      .map(({ slug, name }) => (
                        <option key={slug} value={slug}>
                          {name}
                        </option>
                      ))}
                  </optgroup>
                ))}
              </Select>
            )}
          </Field>
          <Field id="yearsExperience" label="工作年資（年）" optional error={errors.yearsExperience}>
            {(props) => (
              <Input
                {...props}
                inputMode="numeric"
                autoComplete="off"
                maxLength={2}
                value={draft.yearsExperience}
                onChange={(event) => update({ yearsExperience: event.target.value })}
                placeholder="未滿 1 年填 0"
              />
            )}
          </Field>
          <Field id="city" label="所在地" optional>
            {(props) => (
              <Select {...props} value={draft.city} onChange={(event) => update({ city: event.target.value })}>
                <option value="">未填</option>
                {cities.map((city) => (
                  <option key={city}>{city}</option>
                ))}
              </Select>
            )}
          </Field>
        </div>
        <FormError message={failure} />
        <Button type="submit" disabled={saving}>
          {saving && <Loader2 className="animate-spin" />} 儲存
        </Button>
      </form>
    </section>
  );
}
