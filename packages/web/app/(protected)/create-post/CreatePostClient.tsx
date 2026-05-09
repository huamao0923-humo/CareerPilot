'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  PenLine,
  Target,
  Briefcase,
  Building2,
  MapPin,
  Wallet,
  Star,
  AlertCircle,
  Loader2,
  Send,
  Lightbulb,
} from 'lucide-react';
import { useAuth } from '@/components/providers/AuthProvider';
import { INDUSTRIES } from '@/constants/industries';
import { Container } from '@/components/blocks/Container';
import { PageHero } from '@/components/blocks/PageHero';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';
import CompanySearchInput from './CompanySearchInput';

type PostType = 'INTERVIEW' | 'WORK';

interface FormState {
  companyId?: number;
  companyName: string;
  taxId: string;
  industry: string;
  city: string;
  jobTitle: string;
  salary: number;
  salaryUnit: 'MONTHLY' | 'ANNUAL';
  bonusAmount: number;
  yearEndBonusAmount: number;
  interviewStatus: 'PASS' | 'FAIL' | 'PENDING';
  interviewDate: string;
  interviewExperience: string;
  department: string;
  startDate: string;
  workContent: string;
  environmentRating: number;
  futureDevelopmentRating: number;
  hrRating: number;
  interviewContentRating: number;
  replyEfficiencyRating: number;
  workloadRating: number;
  overtimeRating: number;
  teamAtmosphereRating: number;
  managerStyleRating: number;
  advice: string;
}

const initial: FormState = {
  companyName: '',
  taxId: '',
  industry: '',
  city: '',
  jobTitle: '',
  salary: 0,
  salaryUnit: 'MONTHLY',
  bonusAmount: 0,
  yearEndBonusAmount: 0,
  interviewStatus: 'PASS',
  interviewDate: '',
  interviewExperience: '',
  department: '',
  startDate: '',
  workContent: '',
  environmentRating: 3,
  futureDevelopmentRating: 3,
  hrRating: 3,
  interviewContentRating: 3,
  replyEfficiencyRating: 3,
  workloadRating: 3,
  overtimeRating: 3,
  teamAtmosphereRating: 3,
  managerStyleRating: 3,
  advice: '',
};

export default function CreatePostClient() {
  const router = useRouter();
  const { refreshProfile } = useAuth();
  const [type, setType] = useState<PostType>('INTERVIEW');
  const [form, setForm] = useState<FormState>(initial);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((p) => ({ ...p, [key]: value }));

  const minLength = type === 'INTERVIEW' ? form.interviewExperience.length : form.workContent.length;
  const minRequired = 200;
  const meetsMin = minLength >= minRequired;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!form.companyName) {
      setError('請輸入公司名稱');
      return;
    }
    if (!form.industry) {
      setError('請選擇產業');
      return;
    }
    if (minLength < minRequired) {
      setError(`內容至少 ${minRequired} 字（目前 ${minLength}）`);
      return;
    }

    setSubmitting(true);
    try {
      const endpoint = type === 'INTERVIEW' ? '/api/interviews' : '/api/work-shares';
      const payload =
        type === 'INTERVIEW'
          ? {
              companyId: form.companyId,
              companyName: form.companyName,
              taxId: form.taxId,
              industry: form.industry,
              jobTitle: form.jobTitle,
              city: form.city,
              interviewDate: form.interviewDate || undefined,
              interviewStatus: form.interviewStatus,
              salary: Number(form.salary),
              salaryUnit: form.salaryUnit,
              bonusAmount: Number(form.bonusAmount),
              yearEndBonusAmount: Number(form.yearEndBonusAmount),
              interviewExperience: form.interviewExperience,
              advice: form.advice || undefined,
              environmentRating: form.environmentRating,
              hrRating: form.hrRating,
              interviewContentRating: form.interviewContentRating,
              replyEfficiencyRating: form.replyEfficiencyRating,
              futureDevelopmentRating: form.futureDevelopmentRating,
            }
          : {
              companyId: form.companyId,
              companyName: form.companyName,
              taxId: form.taxId,
              industry: form.industry,
              jobTitle: form.jobTitle,
              department: form.department,
              city: form.city,
              startDate: form.startDate || undefined,
              salary: Number(form.salary),
              salaryUnit: form.salaryUnit,
              bonusAmount: Number(form.bonusAmount),
              yearEndBonusAmount: Number(form.yearEndBonusAmount),
              workContent: form.workContent,
              advice: form.advice || undefined,
              environmentRating: form.environmentRating,
              workloadRating: form.workloadRating,
              overtimeRating: form.overtimeRating,
              teamAtmosphereRating: form.teamAtmosphereRating,
              managerStyleRating: form.managerStyleRating,
              futureDevelopmentRating: form.futureDevelopmentRating,
            };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      let data: { id?: number; post?: { id: number }; message?: string | string[] } = {};
      try {
        data = await res.json();
      } catch {
        /* ignore */
      }
      if (!res.ok) {
        const msg = Array.isArray(data.message) ? data.message.join('；') : data.message ?? '發布失敗';
        throw new Error(msg);
      }
      await refreshProfile();
      const newId = data.id ?? data.post?.id;
      if (newId) {
        router.push(type === 'INTERVIEW' ? `/interviews/${newId}` : `/work-shares/${newId}`);
      } else {
        router.push('/profile');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : '發布失敗');
    } finally {
      setSubmitting(false);
    }
  };

  const selectClass =
    'flex h-11 w-full rounded-[var(--radius)] border border-border bg-card px-4 py-2 text-sm font-medium text-foreground outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20';

  const textareaClass = (ok: boolean) =>
    cn(
      'flex w-full rounded-[var(--radius)] border bg-card px-4 py-3 text-sm font-medium text-foreground transition-all resize-none placeholder:text-muted-foreground outline-none focus:ring-2 focus:ring-primary/20',
      ok ? 'border-emerald-brand/40 focus:border-emerald-brand' : 'border-border focus:border-primary'
    );

  return (
    <main className="min-h-screen pb-20">
      <PageHero
        variant="inner"
        eyebrow={<><PenLine className="size-3.5" /> SHARE YOUR STORY</>}
        title={<>分享你的<span className="text-gradient-brand">職涯情報</span></>}
        subtitle="每篇分享可獲得 T 幣獎勵，幫助更多求職者找到方向"
      />

      <Container size="content" className="py-10">
        <Tabs value={type} onValueChange={(v) => setType(v as PostType)}>
          <TabsList className="mx-auto mb-6 h-12 w-full max-w-md p-1">
            <TabsTrigger value="INTERVIEW" className="flex-1 px-4 py-2">
              <Target className="size-4" /> 面試心得
            </TabsTrigger>
            <TabsTrigger value="WORK" className="flex-1 px-4 py-2">
              <Briefcase className="size-4" /> 職場現況
            </TabsTrigger>
          </TabsList>
        </Tabs>

        {error && (
          <div className="mb-6 flex items-start gap-2 rounded-[var(--radius)] border border-destructive/30 bg-destructive/5 p-3 text-sm font-medium text-destructive">
            <AlertCircle className="mt-0.5 size-4 shrink-0" /> {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* 公司資訊 */}
          <Section icon={<Building2 className="size-5" />} title="公司資訊">
            <CompanySearchInput
              value={form.companyName}
              onChange={(c) => {
                set('companyName', c.name);
                set('taxId', c.taxId ?? '');
                set('companyId', c.id);
                if (c.industry) set('industry', c.industry);
              }}
            />
            <Field label="產業分類">
              <select
                value={form.industry}
                onChange={(e) => set('industry', e.target.value)}
                className={selectClass}
                required
              >
                <option value="">請選擇產業</option>
                {INDUSTRIES.map((i) => (
                  <option key={i.value} value={i.value}>
                    {i.label}
                  </option>
                ))}
              </select>
            </Field>
          </Section>

          {/* 職位 */}
          <Section icon={<MapPin className="size-5" />} title="職位資訊">
            <Field label="職稱">
              <Input
                value={form.jobTitle}
                onChange={(e) => set('jobTitle', e.target.value)}
                placeholder="例：軟體工程師"
                required
              />
            </Field>
            <Field label="工作地點 (城市)">
              <Input
                value={form.city}
                onChange={(e) => set('city', e.target.value)}
                placeholder="例：台北市"
                required
              />
            </Field>
            {type === 'INTERVIEW' ? (
              <>
                <Field label="面試日期 (YYYY-MM)">
                  <Input
                    type="month"
                    value={form.interviewDate}
                    onChange={(e) => set('interviewDate', e.target.value)}
                  />
                </Field>
                <Field label="面試結果">
                  <select
                    value={form.interviewStatus}
                    onChange={(e) =>
                      set('interviewStatus', e.target.value as FormState['interviewStatus'])
                    }
                    className={selectClass}
                  >
                    <option value="PASS">錄取</option>
                    <option value="FAIL">感謝狀</option>
                    <option value="PENDING">無聲卡</option>
                  </select>
                </Field>
              </>
            ) : (
              <>
                <Field label="部門">
                  <Input
                    value={form.department}
                    onChange={(e) => set('department', e.target.value)}
                    placeholder="例：研發部"
                  />
                </Field>
                <Field label="到職日期 (YYYY-MM)">
                  <Input
                    type="month"
                    value={form.startDate}
                    onChange={(e) => set('startDate', e.target.value)}
                  />
                </Field>
              </>
            )}
          </Section>

          {/* 薪資 */}
          <Section icon={<Wallet className="size-5" />} title="薪資結構">
            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              <Field label="計薪方式">
                <select
                  value={form.salaryUnit}
                  onChange={(e) => set('salaryUnit', e.target.value as FormState['salaryUnit'])}
                  className={selectClass}
                >
                  <option value="MONTHLY">月薪</option>
                  <option value="ANNUAL">年薪</option>
                </select>
              </Field>
              <Field
                label={`${form.salaryUnit === 'MONTHLY' ? '月薪' : '年薪'} (NTD)`}
                className="md:col-span-2"
              >
                <Input
                  type="number"
                  value={form.salary || ''}
                  onChange={(e) => set('salary', Number(e.target.value))}
                  placeholder="例：50000"
                  required
                  min="0"
                />
              </Field>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Field label="分紅 (個月)">
                <Input
                  type="number"
                  step="0.5"
                  min="0"
                  value={form.bonusAmount || ''}
                  onChange={(e) => set('bonusAmount', Number(e.target.value))}
                  placeholder="0"
                />
              </Field>
              <Field label="年終 (個月)">
                <Input
                  type="number"
                  step="0.5"
                  min="0"
                  value={form.yearEndBonusAmount || ''}
                  onChange={(e) => set('yearEndBonusAmount', Number(e.target.value))}
                  placeholder="0"
                />
              </Field>
            </div>
          </Section>

          {/* 評分 */}
          <Section icon={<Star className="size-5" />} title="評分（1-5 分）">
            <RatingRow label="工作環境" value={form.environmentRating} onChange={(v) => set('environmentRating', v)} />
            <RatingRow label="未來發展" value={form.futureDevelopmentRating} onChange={(v) => set('futureDevelopmentRating', v)} />
            {type === 'INTERVIEW' ? (
              <>
                <RatingRow label="HR 態度" value={form.hrRating} onChange={(v) => set('hrRating', v)} />
                <RatingRow label="面試專業度" value={form.interviewContentRating} onChange={(v) => set('interviewContentRating', v)} />
                <RatingRow label="回覆效率" value={form.replyEfficiencyRating} onChange={(v) => set('replyEfficiencyRating', v)} />
              </>
            ) : (
              <>
                <RatingRow label="工作負荷（5=輕鬆）" value={form.workloadRating} onChange={(v) => set('workloadRating', v)} />
                <RatingRow label="加班頻率（5=不加班）" value={form.overtimeRating} onChange={(v) => set('overtimeRating', v)} />
                <RatingRow label="團隊氣氛" value={form.teamAtmosphereRating} onChange={(v) => set('teamAtmosphereRating', v)} />
                <RatingRow label="主管風格" value={form.managerStyleRating} onChange={(v) => set('managerStyleRating', v)} />
              </>
            )}
          </Section>

          {/* 內容 */}
          <Section
            icon={type === 'INTERVIEW' ? <Target className="size-5" /> : <Briefcase className="size-5" />}
            title={type === 'INTERVIEW' ? '面試經驗分享' : '職場內容分享'}
          >
            <Field
              label={
                <span className="flex items-center justify-between gap-2">
                  <span>內容（最少 {minRequired} 字）</span>
                  <span className={cn('text-xs font-bold', meetsMin ? 'text-emerald-brand' : 'text-muted-foreground')}>
                    {minLength} / {minRequired}
                  </span>
                </span>
              }
            >
              <textarea
                value={type === 'INTERVIEW' ? form.interviewExperience : form.workContent}
                onChange={(e) =>
                  set(type === 'INTERVIEW' ? 'interviewExperience' : 'workContent', e.target.value)
                }
                rows={8}
                placeholder={
                  type === 'INTERVIEW'
                    ? '面試流程、考題、面試官態度...'
                    : '日常工作內容、加班狀況、福利...'
                }
                className={textareaClass(meetsMin)}
                required
              />
            </Field>
            <Field label="給後人的建議（選填，建議 ≥ 150 字）">
              <textarea
                value={form.advice}
                onChange={(e) => set('advice', e.target.value)}
                rows={4}
                placeholder="想對未來面試這個職位的人說什麼？"
                className={textareaClass(false)}
              />
              <div className="mt-2 flex items-center gap-1.5 text-xs font-medium text-amber-brand">
                <Lightbulb className="size-3.5" /> 詳細建議能幫助更多人，並可獲得額外 T 幣獎勵
              </div>
            </Field>
          </Section>

          <Button
            type="submit"
            disabled={submitting}
            variant="gradient"
            size="xl"
            className="w-full"
          >
            {submitting ? (
              <>
                <Loader2 className="size-5 animate-spin" /> 發布中...
              </>
            ) : (
              <>
                <Send className="size-5" /> 發布情報
              </>
            )}
          </Button>
        </form>
      </Container>
    </main>
  );
}

function Section({
  icon,
  title,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-[var(--radius-lg)] border border-border/60 bg-card p-6 space-y-4">
      <h2 className="flex items-center gap-2 text-base font-extrabold tracking-tight text-foreground">
        <span className="text-primary">{icon}</span>
        {title}
      </h2>
      {children}
    </section>
  );
}

function Field({
  label,
  children,
  className = '',
}: {
  label: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('space-y-1.5', className)}>
      <Label>{label}</Label>
      {children}
    </div>
  );
}

function RatingRow({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3 py-1.5">
      <span className="text-sm font-semibold text-foreground/80">{label}</span>
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => onChange(n)}
            className={cn(
              'flex size-9 items-center justify-center rounded-[var(--radius-sm)] text-sm font-bold transition-all',
              n <= value
                ? 'bg-amber-brand text-amber-brand-foreground shadow-glow-amber'
                : 'bg-muted text-muted-foreground hover:bg-border'
            )}
          >
            {n}
          </button>
        ))}
      </div>
    </div>
  );
}
