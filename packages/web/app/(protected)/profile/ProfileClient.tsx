'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Pencil, Coins, Loader2, Save, X, Inbox, Download, ExternalLink,
  Calendar, MapPin, Briefcase, ThumbsUp, ThumbsDown, MessageCircle,
  Target, Bell, Lock, LogOut, Trash2, Shield, Users, Settings,
  AlertCircle, CheckCircle, Star, Sparkles, ArrowRight, Check,
  FileText, PenLine,
} from 'lucide-react';
import type { User } from '@careerpilot/shared';
import { useAuth } from '@/components/providers/AuthProvider';
import { apiClient } from '@/lib/api-client';
import { formatSalary, truncateContent } from '@/lib/salary';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { EmptyState } from '@/components/blocks/EmptyState';
import { cn } from '@/lib/utils';

// ─── Types ─────────────────────────────────────────────────────────────
interface ProfileFormData {
  nickname: string;
  jobTitle: string;
  companyName: string;
  yearsOfExperience: number;
  currentJobTenure: number;
}
interface PostItem {
  id: number;
  type: 'INTERVIEW' | 'WORK';
  salary: number;
  salaryUnit: string;
  bonusAmount?: number;
  yearEndBonusAmount?: number;
  interviewExperience?: string;
  workContent?: string;
  createdAt: string;
  company: { id?: number; name: string };
  user?: { nickname: string };
}

function deriveFormData(user: User | null | undefined): ProfileFormData {
  return {
    nickname: user?.nickname ?? '',
    jobTitle: user?.jobTitle ?? '',
    companyName: user?.companyName ?? '',
    yearsOfExperience: user?.yearsOfExperience ?? 0,
    currentJobTenure: user?.currentJobTenure ?? 0,
  };
}

function calcCompleteness(user: User): number {
  const fields = [
    user.nickname, user.email, user.jobTitle, user.companyName,
    user.yearsOfExperience, user.currentJobTenure,
  ];
  const filled = fields.filter((f) => f !== undefined && f !== null && f !== '' && f !== 0).length;
  return Math.round((filled / fields.length) * 100);
}

// ─── Toggle ─────────────────────────────────────────────────────────────
function Toggle({ on, onChange }: { on: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!on)}
      aria-pressed={on}
      className={cn(
        'relative w-10 h-5.5 rounded-full transition-colors duration-200 shrink-0',
        on ? 'bg-brand-career-blue' : 'bg-brand-deep-navy/15'
      )}
    >
      <span
        className={cn(
          'absolute top-0.5 size-4.5 rounded-full bg-white shadow-sm transition-all duration-200',
          on ? 'left-5' : 'left-0.5'
        )}
      />
    </button>
  );
}

// ─── Bar ────────────────────────────────────────────────────────────────
function MiniBar({ value, color }: { value: number; color: string }) {
  return (
    <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(3,40,107,0.08)' }}>
      <span className="block h-full rounded-full" style={{ width: `${value}%`, background: color }} />
    </div>
  );
}

// ─── Stars ──────────────────────────────────────────────────────────────
function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          className={cn('size-3.5', i < Math.round(rating) ? 'text-amber-400' : 'text-brand-deep-navy/15')}
          fill={i < Math.round(rating) ? 'currentColor' : 'none'}
        />
      ))}
    </div>
  );
}

// ─── Tab Bar ─────────────────────────────────────────────────────────────
type TabId = 'reviews' | 'salary' | 'saved' | 'settings';
const TABS: { id: TabId; label: string; en: string; count?: number }[] = [
  { id: 'reviews',  label: '我的評價', en: 'REVIEWS' },
  { id: 'salary',   label: '我的薪資', en: 'SALARY' },
  { id: 'saved',    label: '收藏清單', en: 'SAVED' },
  { id: 'settings', label: '帳號設定', en: 'SETTINGS' },
];

function TabBar({ active, onTab, counts }: { active: TabId; onTab: (t: TabId) => void; counts: Partial<Record<TabId, number>> }) {
  return (
    <div className="border-b border-brand-deep-navy/10 flex items-end gap-1">
      {TABS.map((t) => {
        const on = active === t.id;
        return (
          <button
            key={t.id}
            type="button"
            onClick={() => onTab(t.id)}
            className={cn(
              'relative inline-flex items-end gap-2 px-4 h-12 font-bold text-[14px] transition-colors',
              on ? 'text-brand-career-blue' : 'text-brand-deep-navy/55 hover:text-brand-deep-navy'
            )}
          >
            {t.label}
            {counts[t.id] != null && (
              <span className={cn(
                'px-1.5 py-0.5 mb-2 rounded font-mono text-[10.5px]',
                on ? 'bg-brand-mist text-brand-career-blue' : 'bg-brand-deep-navy/5 text-brand-deep-navy/45'
              )}>
                {counts[t.id]}
              </span>
            )}
            <span className={cn(
              'font-mono text-[9px] tracking-[0.18em] mb-3',
              on ? 'text-brand-career-blue/70' : 'text-brand-deep-navy/35'
            )}>
              {t.en}
            </span>
            {on && (
              <span className="absolute inset-x-3.5 bottom-0 h-0.75 rounded-t-full bg-brand-career-blue" />
            )}
          </button>
        );
      })}
    </div>
  );
}

// ─── Review Card ─────────────────────────────────────────────────────────
const COMPANY_COLORS: Record<string, string> = {
  '台積電': '#0034AF', '聯發科': '#16A34A', 'LINE': '#10B981',
  'Google': '#EA4335', 'Meta': '#1877F2',
};
function getCompanyColor(name: string) {
  for (const key of Object.keys(COMPANY_COLORS)) {
    if (name.includes(key)) return COMPANY_COLORS[key];
  }
  return '#0034AF';
}
function getCompanyInitials(name: string) {
  return name.slice(0, 3).toUpperCase();
}

function ReviewCard({ post, onEdit }: { post: PostItem; onEdit?: () => void }) {
  const bg = getCompanyColor(post.company.name);
  const isInterview = post.type === 'INTERVIEW';
  const salary = formatSalary(post.salary, post.salaryUnit, post.bonusAmount, post.yearEndBonusAmount);
  const content = isInterview ? post.interviewExperience : post.workContent;
  const href = isInterview ? `/interviews/${post.id}` : `/work-shares/${post.id}`;

  return (
    <article
      className="p-6 rounded-[18px] transition-all duration-300 hover:-translate-y-0.5"
      style={{
        background: 'linear-gradient(155deg, rgba(255,255,255,0.92) 0%, rgba(220,234,255,0.55) 60%, rgba(195,222,255,0.45) 100%)',
        border: '1px solid rgba(103,214,255,0.32)',
        boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.85), 0 14px 36px -22px rgba(3,40,107,0.20)',
      }}
    >
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div
            className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-extrabold text-[12px] shrink-0"
            style={{ background: bg }}
          >
            {getCompanyInitials(post.company.name)}
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-extrabold text-[17px]" style={{ color: '#2055E0' }}>
                {post.company.name}
              </span>
              <span className="text-brand-deep-navy/40">·</span>
              <span className="text-brand-deep-navy text-[14px]">{post.user?.nickname ?? '匿名'}</span>
            </div>
            <div className="font-mono text-[10.5px] text-brand-deep-navy/45 mt-0.5 tracking-wide">
              發布於 {new Date(post.createdAt).toLocaleDateString('zh-TW', { year: 'numeric', month: '2-digit', day: '2-digit' })}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <span className={cn(
            'inline-flex items-center gap-1 px-2 h-6 rounded-md font-bold text-[11px]',
            isInterview ? 'bg-violet-100 text-violet-700' : 'bg-emerald-100 text-emerald-700'
          )}>
            <span className={cn('w-1.5 h-1.5 rounded-full', isInterview ? 'bg-violet-500' : 'bg-emerald-500')} />
            {isInterview ? '面試心得' : '職場現況'}
          </span>
          <Button
            asChild
            variant="ghost"
            size="icon"
            className="w-8 h-8 rounded-lg hover:bg-brand-career-blue/10 hover:text-brand-career-blue text-brand-deep-navy/45"
          >
            <Link href={href}><ArrowRight className="size-3.5" /></Link>
          </Button>
        </div>
      </div>

      {/* Salary */}
      <div className="mt-4 flex items-center gap-2">
        <span className="font-mono font-extrabold text-brand-career-blue text-[18px]">{salary.main}</span>
        <span className="text-brand-deep-navy/45 text-[12px]">{salary.label}</span>
      </div>

      {/* Content excerpt */}
      {content && (
        <p className="mt-3 text-[13px] text-brand-deep-navy/70 leading-snug line-clamp-2 font-semibold">
          「{truncateContent(content, 120)}」
        </p>
      )}

      {/* Metrics bars */}
      <div className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2">
        {[
          { label: '薪資競爭力', value: Math.min(100, Math.round((post.salary / 1500) * 100)), color: '#0034AF' },
          { label: isInterview ? '面試難度' : '工作生活平衡', value: 72, color: '#2DB4FF' },
        ].map(({ label, value, color }) => (
          <div key={label}>
            <div className="flex items-baseline justify-between mb-1">
              <span className="text-[11px] text-brand-deep-navy/60">{label}</span>
              <span className="font-mono text-[11px] font-bold text-brand-deep-navy">{value}</span>
            </div>
            <MiniBar value={value} color={color} />
          </div>
        ))}
      </div>

      {/* Footer */}
      <div
        className="mt-5 pt-4 flex items-center justify-between"
        style={{ borderTop: '1px solid rgba(3,40,107,0.08)' }}
      >
        <div className="flex items-center gap-4 text-[12px] text-brand-deep-navy/55">
          <span className="inline-flex items-center gap-1">
            <ThumbsUp className="size-3" /> 有幫助
          </span>
          <span className="inline-flex items-center gap-1 text-emerald-600 font-bold">
            <CheckCircle className="size-3" /> 公開
          </span>
        </div>
        <Link
          href={href}
          className="text-brand-career-blue text-[12.5px] font-bold inline-flex items-center gap-1 hover:underline"
        >
          檢視完整評價 <ArrowRight className="size-3" />
        </Link>
      </div>
    </article>
  );
}

// ─── Settings: Personal Info ─────────────────────────────────────────────
function PersonalInfoCard({
  user, formData, setFormData, saving, onSave, message,
}: {
  user: User;
  formData: ProfileFormData;
  setFormData: React.Dispatch<React.SetStateAction<ProfileFormData>>;
  saving: boolean;
  onSave: () => void;
  message: string;
}) {
  return (
    <article
      className="rounded-lg p-7"
      style={{
        background: '#FFFFFF',
        border: '1px solid rgba(214,230,255,0.9)',
        boxShadow: '0 1px 0 rgba(20,72,200,0.04), 0 18px 44px -22px rgba(3,40,107,0.18)',
      }}
    >
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-brand-mist text-brand-career-blue flex items-center justify-center">
          <Users className="size-4" />
        </div>
        <div>
          <h3 className="font-extrabold text-brand-deep-navy text-[16px]">個人資訊</h3>
          <div className="font-mono text-[10px] tracking-[0.22em] text-brand-deep-navy/40 mt-0.5">PERSONAL INFO</div>
        </div>
        <span className="ml-auto inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 text-[10.5px] font-bold">
          <Check className="size-3" /> 已同步
        </span>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-5">
        <div>
          <Label className="text-[12px] font-bold text-brand-deep-navy mb-1.5 block">暱稱（公開顯示）</Label>
          <Input
            value={formData.nickname}
            onChange={(e) => setFormData((p) => ({ ...p, nickname: e.target.value }))}
            className="h-11 rounded-[10px] border-brand-deep-navy/10 bg-[#FAFCFF] focus:border-brand-career-blue"
          />
        </div>
        <div>
          <Label className="text-[12px] font-bold text-brand-deep-navy mb-1.5 block">現職職稱</Label>
          <Input
            value={formData.jobTitle}
            onChange={(e) => setFormData((p) => ({ ...p, jobTitle: e.target.value }))}
            className="h-11 rounded-[10px] border-brand-deep-navy/10 bg-[#FAFCFF] focus:border-brand-career-blue"
          />
        </div>
        <div>
          <Label className="text-[12px] font-bold text-brand-deep-navy mb-1.5 block">Email 信箱</Label>
          <div className="flex items-center gap-2">
            <Input
              value={user.email}
              readOnly
              className="h-11 rounded-[10px] bg-brand-deep-navy/4 text-brand-deep-navy/55 border-brand-deep-navy/10"
            />
          </div>
        </div>
        <div>
          <Label className="text-[12px] font-bold text-brand-deep-navy mb-1.5 block">公司名稱</Label>
          <Input
            value={formData.companyName}
            onChange={(e) => setFormData((p) => ({ ...p, companyName: e.target.value }))}
            className="h-11 rounded-[10px] border-brand-deep-navy/10 bg-[#FAFCFF] focus:border-brand-career-blue"
          />
        </div>
        <div>
          <Label className="text-[12px] font-bold text-brand-deep-navy mb-1.5 block">總年資（年）</Label>
          <Input
            type="number"
            step="0.1"
            value={formData.yearsOfExperience}
            onChange={(e) => setFormData((p) => ({ ...p, yearsOfExperience: Number(e.target.value) }))}
            className="h-11 rounded-[10px] border-brand-deep-navy/10 bg-[#FAFCFF] focus:border-brand-career-blue"
          />
        </div>
        <div>
          <Label className="text-[12px] font-bold text-brand-deep-navy mb-1.5 block">現職年資（年）</Label>
          <Input
            type="number"
            step="0.1"
            value={formData.currentJobTenure}
            onChange={(e) => setFormData((p) => ({ ...p, currentJobTenure: Number(e.target.value) }))}
            className="h-11 rounded-[10px] border-brand-deep-navy/10 bg-[#FAFCFF] focus:border-brand-career-blue"
          />
        </div>
      </div>

      <div className="mt-5 pt-5 flex items-center justify-between" style={{ borderTop: '1px solid rgba(3,40,107,0.08)' }}>
        {message ? (
          <span className={cn('text-[11.5px] font-semibold', message === '個人資料已更新' ? 'text-emerald-600' : 'text-rose-600')}>
            {message}
          </span>
        ) : (
          <span className="text-[11.5px] text-brand-deep-navy/55">填寫完整資料可解鎖進階數據</span>
        )}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setFormData(deriveFormData(user))}
            className="h-10 px-4 rounded-lg border text-brand-deep-navy/65 text-[13px] font-semibold hover:border-brand-career-blue hover:text-brand-career-blue"
            style={{ borderColor: 'rgba(214,230,255,0.9)' }}
          >
            取消
          </button>
          <button
            type="button"
            onClick={onSave}
            disabled={saving}
            className="h-10 px-5 rounded-lg bg-brand-career-blue text-white text-[13px] font-bold hover:bg-brand-icy inline-flex items-center gap-1.5 disabled:opacity-60"
          >
            {saving ? <Loader2 className="size-3.5 animate-spin" /> : <Check className="size-3.5" />}
            儲存變更
          </button>
        </div>
      </div>
    </article>
  );
}

// ─── Settings: Notifications ──────────────────────────────────────────────
function NotifCard() {
  const [s, setS] = useState({
    newReview: true, salary: true, advice: false,
    news: false, weekly: true, marketing: false,
  });
  const items = [
    { k: 'newReview', l: '新評論通知',   d: '當你的評價收到新留言或讚時通知你。',         icon: <MessageCircle className="size-3.5" /> },
    { k: 'salary',    l: '薪資更新提醒', d: '你追蹤的公司有薪資變動時，每日彙整通知。',    icon: <Coins className="size-3.5" /> },
    { k: 'advice',    l: '職涯建議',     d: 'AI 教練每週分析你的活動，給出個人化建議。',   icon: <Target className="size-3.5" /> },
    { k: 'news',      l: '突發新聞推播', d: '裁員、併購等重大職場事件即時推送。',          icon: <Bell className="size-3.5" /> },
    { k: 'weekly',    l: '每週情報摘要', d: '週一早上 8 點 · 10 則精選職場情報。',         icon: <Calendar className="size-3.5" /> },
    { k: 'marketing', l: '行銷活動',     d: '產品更新、社群活動、抽獎等通知。',            icon: <Sparkles className="size-3.5" /> },
  ] as const;

  return (
    <article
      className="rounded-lg p-7"
      style={{
        background: '#FFFFFF',
        border: '1px solid rgba(214,230,255,0.9)',
        boxShadow: '0 1px 0 rgba(20,72,200,0.04), 0 18px 44px -22px rgba(3,40,107,0.18)',
      }}
    >
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-brand-mist text-brand-career-blue flex items-center justify-center">
          <Bell className="size-4" />
        </div>
        <div>
          <h3 className="font-extrabold text-brand-deep-navy text-[16px]">通知偏好</h3>
          <div className="font-mono text-[10px] tracking-[0.22em] text-brand-deep-navy/40 mt-0.5">NOTIFICATION PREFERENCES</div>
        </div>
      </div>
      <div className="mt-5" style={{ borderTop: 'none' }}>
        {items.map((it) => (
          <div
            key={it.k}
            className="py-3.5 flex items-center gap-3"
            style={{ borderBottom: '1px solid rgba(3,40,107,0.08)' }}
          >
            <div className="w-9 h-9 rounded-lg bg-brand-mist text-brand-career-blue flex items-center justify-center shrink-0">
              {it.icon}
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-bold text-brand-deep-navy text-[13.5px]">{it.l}</div>
              <div className="text-brand-deep-navy/55 text-[11.5px] mt-0.5">{it.d}</div>
            </div>
            <Toggle on={s[it.k]} onChange={(v) => setS((p) => ({ ...p, [it.k]: v }))} />
          </div>
        ))}
      </div>
    </article>
  );
}

// ─── Settings: Danger Zone ────────────────────────────────────────────────
function DangerCard({ tCoins, postCount }: { tCoins: number; postCount: number }) {
  return (
    <article className="rounded-lg border border-rose-200 bg-rose-50/40 p-7">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-rose-100 text-rose-600 flex items-center justify-center">
          <AlertCircle className="size-4" />
        </div>
        <div>
          <h3 className="font-extrabold text-rose-700 text-[16px]">危險區域</h3>
          <div className="font-mono text-[10px] tracking-[0.22em] text-rose-500 mt-0.5">DANGER ZONE</div>
        </div>
      </div>
      <div className="mt-5 space-y-3">
        <div className="flex items-center justify-between p-4 rounded-xl bg-white border border-rose-200">
          <div>
            <div className="font-bold text-brand-deep-navy text-[13.5px]">暫停帳號</div>
            <div className="text-brand-deep-navy/55 text-[11.5px] mt-0.5">暫時停用，保留所有資料 30 天後可恢復。</div>
          </div>
          <button
            type="button"
            className="h-9 px-4 rounded-lg border border-rose-300 bg-white text-rose-600 text-[12.5px] font-bold hover:bg-rose-50 transition-colors"
          >
            暫停帳號
          </button>
        </div>
        <div className="flex items-center justify-between p-4 rounded-xl bg-white border border-rose-200">
          <div>
            <div className="font-bold text-brand-deep-navy text-[13.5px]">永久刪除帳號</div>
            <div className="text-rose-600 text-[11.5px] mt-0.5 font-semibold">
              <AlertCircle className="inline size-3 -mt-0.5 mr-1" />
              此操作無法復原 · 你的 {tCoins} T-Coins 與 {postCount} 則公開評價將永久消失。
            </div>
          </div>
          <button
            type="button"
            className="h-9 px-4 rounded-lg bg-rose-600 text-white text-[12.5px] font-bold hover:bg-rose-700 inline-flex items-center gap-1.5 transition-colors"
          >
            <Trash2 className="size-3.5" /> 刪除帳號
          </button>
        </div>
      </div>
    </article>
  );
}

// ─── Main Page ─────────────────────────────────────────────────────────
export default function ProfileClient() {
  const { user, refreshProfile } = useAuth();
  const [activeTab, setActiveTab] = useState<TabId>('reviews');
  const [myPosts, setMyPosts] = useState<PostItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState(() => deriveFormData(user));
  const [syncedUserId, setSyncedUserId] = useState<number | null>(user?.id ?? null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  if (user && user.id !== syncedUserId) {
    setSyncedUserId(user.id);
    setFormData(deriveFormData(user));
  }

  useEffect(() => {
    if (activeTab !== 'reviews') return;
    let cancelled = false;
    setLoading(true);
    apiClient.get<PostItem[]>('/users/my-posts')
      .then((data) => { if (!cancelled) setMyPosts(Array.isArray(data) ? data : []); })
      .catch(() => { if (!cancelled) setMyPosts([]); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [activeTab]);

  const handleSave = async () => {
    setSaving(true);
    setMessage('');
    try {
      await apiClient.patch('/users/profile', formData);
      await refreshProfile();
      setMessage('個人資料已更新');
    } catch {
      setMessage('更新失敗');
    } finally {
      setSaving(false);
    }
  };

  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="size-6 animate-spin text-brand-deep-navy/40" />
      </div>
    );
  }

  const completeness = calcCompleteness(user);
  const tabCounts: Partial<Record<TabId, number>> = { reviews: myPosts.length };

  return (
    <div
      className="min-h-screen pb-20 relative"
      style={{
        background: 'var(--gradient-hero-glass)',
      }}
    >
      {/* Glass Layers 背景裝飾 */}
      <div aria-hidden className="pointer-events-none fixed inset-0 z-0">
        <div className="absolute -inset-40 opacity-20 animate-glass-shift"
          style={{
            background: 'linear-gradient(135deg, rgba(103, 214, 255, 0.15) 0%, rgba(45, 132, 255, 0.08) 100%)',
          }}
        />
      </div>

      {/* 內容層 */}
      <div className="relative z-10">
      {/* ── Profile Header ─────────────────────────────────────── */}
      <section className="max-w-330 mx-auto px-4 sm:px-8 pt-10">
        <div className="mb-4 flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-brand-career-blue/10 text-brand-career-blue font-mono font-extrabold text-[10px] tracking-[0.22em]">
            MY PROFILE · 個人檔案
          </span>
          <span className="font-mono text-[11px] tracking-[0.18em] text-brand-deep-navy/35">
            T-Coins {user.t_coins}
          </span>
        </div>

        <article
          className="p-8 rounded-lg"
          style={{
            background: '#FFFFFF',
            border: '1px solid rgba(214,230,255,0.9)',
            boxShadow: '0 1px 0 rgba(20,72,200,0.04), 0 18px 44px -22px rgba(3,40,107,0.18)',
          }}
        >
          <div className="flex items-start justify-between flex-wrap gap-6">
            {/* Left: avatar + identity */}
            <div className="flex items-center gap-5">
              <div className="relative shrink-0">
                <div
                  className="w-22 h-22 rounded-full text-white flex items-center justify-center font-extrabold"
                  style={{
                    background: 'linear-gradient(135deg, #0034AF, #2DB4FF)',
                    boxShadow: '0 18px 60px -12px rgba(0,52,175,0.55), 0 0 0 1px rgba(45,180,255,0.25)',
                    fontSize: 38,
                    letterSpacing: '-0.01em',
                  }}
                >
                  {user.nickname.charAt(0).toUpperCase()}
                </div>
                <span className="absolute bottom-1 right-1 w-5 h-5 rounded-full bg-emerald-500 ring-4 ring-white" />
              </div>

              <div>
                <div className="flex items-center gap-3 flex-wrap">
                  <h1
                    className="font-extrabold text-brand-deep-navy"
                    style={{ fontSize: 28, letterSpacing: '-0.02em' }}
                  >
                    {user.nickname}
                  </h1>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 text-[11px] font-bold border border-emerald-200">
                    <Check className="size-3" /> 已驗證
                  </span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-50 text-amber-700 text-[11px] font-bold border border-amber-200">
                    <Sparkles className="size-3" /> 達人會員
                  </span>
                </div>
                {(user.jobTitle || user.companyName) && (
                  <div className="mt-1.5 text-brand-career-blue text-[15px] font-semibold inline-flex items-center gap-1.5">
                    <Briefcase className="size-3.5" />
                    {user.jobTitle ?? ''}
                    {user.jobTitle && user.companyName && <span className="text-brand-deep-navy/35">·</span>}
                    {user.companyName ?? ''}
                  </div>
                )}
                <div className="mt-2.5 flex items-center flex-wrap gap-4 text-[12.5px] text-brand-deep-navy/55">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="size-3" /> 帳號使用中
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-amber-50 text-amber-700 font-bold">
                    <Coins className="size-3" /> T-Coins
                    <span className="font-mono">{user.t_coins}</span>
                  </span>
                </div>
              </div>
            </div>

            {/* Right: completeness + actions */}
            <div className="flex-1 min-w-70 max-w-120">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[12.5px] font-bold text-brand-deep-navy inline-flex items-center gap-1.5">
                  <Target className="size-3.5 text-brand-career-blue" /> 個人檔案完整度
                </span>
                <span className="font-mono font-extrabold text-brand-career-blue text-[15px]">{completeness}%</span>
              </div>
              <div className="h-2.5 rounded-full overflow-hidden" style={{ background: 'rgba(3,40,107,0.08)' }}>
                <span
                  className="block h-full rounded-full transition-all"
                  style={{ width: `${completeness}%`, background: 'linear-gradient(90deg, #0034AF, #2DB4FF)' }}
                />
              </div>
              <div className="mt-2 text-[11.5px] text-brand-deep-navy/55">
                完成個人資訊可獲得 <span className="text-amber-600 font-bold">+30 T-Coins</span> · 解鎖更多進階數據
              </div>
              <div className="mt-4 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('settings')}
                  className="inline-flex items-center gap-1.5 h-10 px-4 rounded-xl bg-brand-career-blue text-white text-[13px] font-bold hover:bg-brand-icy transition-colors"
                >
                  <Pencil className="size-3.5" /> 編輯個人檔案
                </button>
                <button
                  type="button"
                  className="inline-flex items-center gap-1.5 h-10 px-3.5 rounded-xl border text-brand-deep-navy/70 text-[13px] font-semibold hover:border-brand-career-blue hover:text-brand-career-blue transition-colors"
                  style={{ borderColor: 'rgba(214,230,255,0.9)' }}
                >
                  <Download className="size-3.5" /> 匯出資料
                </button>
              </div>
            </div>
          </div>
        </article>
      </section>

      {/* ── Career Stats ──────────────────────────────────────── */}
      <section className="max-w-330 mx-auto px-4 sm:px-8 mt-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-5">
          {[
            { label: '發布情報', en: 'POSTS', value: myPosts.length.toString(), sub: '篇 · 已公開分享', color: '#0034AF', icon: <PenLine className="size-4.5" /> },
            { label: '評論公司', en: 'COMPANIES', value: String(new Set(myPosts.map((p) => p.company.name)).size), sub: '家 · 真實評價', color: '#2DB4FF', icon: <Briefcase className="size-4.5" /> },
            { label: '累積貢獻值', en: 'T-COINS', value: String(user.t_coins), sub: '點 · 持續累積中', color: '#F59E0B', icon: <Coins className="size-4.5" /> },
            { label: '被收藏次數', en: 'HELPFUL', value: '—', sub: '次 · 感謝你的分享', color: '#10B981', icon: <ThumbsUp className="size-4.5" /> },
          ].map((s) => (
            <article
              key={s.label}
              className="p-5 rounded-[18px] relative overflow-hidden"
              style={{
                background: 'linear-gradient(180deg, #FFFFFF 0%, #FAFCFF 100%)',
                border: '1px solid rgba(214,230,255,0.9)',
                boxShadow: '0 1px 0 rgba(20,72,200,0.04), 0 12px 30px -18px rgba(3,40,107,0.18)',
              }}
            >
              <div
                className="absolute top-0 bottom-0 left-0 w-1.5"
                style={{ background: `linear-gradient(180deg, ${s.color}, ${s.color}66)` }}
              />
              <div className="flex items-start justify-between">
                <div
                  className="w-11 h-11 rounded-xl flex items-center justify-center text-white"
                  style={{ background: s.color, boxShadow: `0 10px 24px -10px ${s.color}` }}
                >
                  {s.icon}
                </div>
                <span className="font-mono text-[10px] tracking-[0.20em]" style={{ color: s.color }}>
                  {s.en}
                </span>
              </div>
              <div
                className="mt-4 font-mono font-extrabold text-brand-deep-navy leading-none"
                style={{ fontSize: 36, letterSpacing: '-0.02em' }}
              >
                {s.value}
              </div>
              <div className="text-brand-deep-navy/55 text-[12.5px] mt-2">{s.sub}</div>
            </article>
          ))}
        </div>
      </section>

      {/* ── Tab Navigation + Content ──────────────────────────── */}
      <div className="max-w-330 mx-auto px-4 sm:px-8 mt-8">
        <TabBar active={activeTab} onTab={setActiveTab} counts={tabCounts} />
      </div>

      {/* Reviews Tab */}
      {activeTab === 'reviews' && (
        <section className="max-w-330 mx-auto px-4 sm:px-8 mt-6">
          <div className="flex items-center justify-between mb-5 flex-wrap gap-3">
            <div>
              <h2 className="font-extrabold text-brand-deep-navy" style={{ fontSize: 22, letterSpacing: '-0.01em' }}>
                我發布的評價
              </h2>
              <p className="text-brand-deep-navy/55 text-[13px] mt-1">
                共 {myPosts.length} 則公開 · 感謝你的貢獻
              </p>
            </div>
            <Button asChild variant="gradient" size="sm">
              <Link href="/create-post">
                <PenLine className="size-3.5" /> 撰寫新評價
              </Link>
            </Button>
          </div>

          {loading ? (
            <div className="flex justify-center py-20">
              <Loader2 className="size-6 animate-spin text-brand-deep-navy/40" />
            </div>
          ) : myPosts.length === 0 ? (
            <EmptyState
              variant="plain"
              icon={<Inbox />}
              title="還沒有發布評價"
              description="分享你的職場經驗，幫助更多人，並獲得 T-Coins 獎勵"
              action={
                <Button asChild variant="gradient">
                  <Link href="/create-post">立即分享</Link>
                </Button>
              }
            />
          ) : (
            <div className="space-y-4">
              {myPosts.map((post) => <ReviewCard key={`${post.type}-${post.id}`} post={post} />)}
            </div>
          )}
        </section>
      )}

      {/* Salary / Saved stubs */}
      {(activeTab === 'salary' || activeTab === 'saved') && (
        <section className="max-w-330 mx-auto px-4 sm:px-8 mt-6">
          <EmptyState
            variant="plain"
            icon={activeTab === 'salary' ? <Coins /> : <FileText />}
            title={activeTab === 'salary' ? '薪資紀錄建置中' : '收藏功能即將推出'}
            description={activeTab === 'salary' ? '分享薪資資訊後，資料將顯示於此' : '收藏喜歡的公司評價，方便日後查閱'}
          />
        </section>
      )}

      {/* Settings Tab */}
      {activeTab === 'settings' && (
        <section className="max-w-330 mx-auto px-4 sm:px-8 mt-6 pb-12">
          <div className="flex items-center justify-between mb-5 flex-wrap gap-3">
            <div>
              <h2 className="font-extrabold text-brand-deep-navy" style={{ fontSize: 22, letterSpacing: '-0.01em' }}>
                帳號設定
              </h2>
              <p className="text-brand-deep-navy/55 text-[13px] mt-1">管理個人資料、安全、通知與隱私偏好。</p>
            </div>
          </div>
          <div className="space-y-5">
            <PersonalInfoCard
              user={user}
              formData={formData}
              setFormData={setFormData}
              saving={saving}
              onSave={handleSave}
              message={message}
            />
            <NotifCard />
            <DangerCard tCoins={user.t_coins} postCount={myPosts.length} />
          </div>
        </section>
      )}
      </div>
      {/* 關閉內容層 */}
    </div>
  );
}
