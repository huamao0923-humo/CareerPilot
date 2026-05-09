'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Pencil, Coins, FileText, Lock, Loader2, Save, X, Inbox } from 'lucide-react';
import type { User } from '@careerpilot/shared';
import { useAuth } from '@/components/providers/AuthProvider';
import { apiClient } from '@/lib/api-client';
import { formatSalary, truncateContent } from '@/lib/salary';
import { Container } from '@/components/blocks/Container';
import { EmptyState } from '@/components/blocks/EmptyState';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';

interface ProfileFormData {
  nickname: string;
  jobTitle: string;
  companyName: string;
  yearsOfExperience: number;
  currentJobTenure: number;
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
  company: { name: string };
  user?: { nickname: string };
}

export default function ProfileClient() {
  const { user, refreshProfile } = useAuth();
  const [tab, setTab] = useState<'MY' | 'UNLOCKED'>('MY');
  const [myPosts, setMyPosts] = useState<PostItem[]>([]);
  const [unlocked, setUnlocked] = useState<PostItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState(() => deriveFormData(user));
  const [syncedUserId, setSyncedUserId] = useState<number | null>(user?.id ?? null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  // Render-time sync: 當 user 物件變動時重置表單（React 19 推薦的 setState during render 模式）
  if (user && user.id !== syncedUserId) {
    setSyncedUserId(user.id);
    setFormData(deriveFormData(user));
  }

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      try {
        if (tab === 'MY') {
          const data = await apiClient.get<PostItem[]>('/users/my-posts');
          if (!cancelled) setMyPosts(Array.isArray(data) ? data : []);
        } else {
          const data = await apiClient.get<PostItem[]>('/users/unlocked-posts');
          if (!cancelled) setUnlocked(Array.isArray(data) ? data : []);
        }
      } catch {
        if (!cancelled) {
          if (tab === 'MY') setMyPosts([]);
          else setUnlocked([]);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => {
      cancelled = true;
    };
  }, [tab]);

  const handleSave = async () => {
    setSaving(true);
    setMessage('');
    try {
      await apiClient.patch('/users/profile', formData);
      await refreshProfile();
      setMessage('個人資料已更新');
      setEditing(false);
    } catch {
      setMessage('更新失敗');
    } finally {
      setSaving(false);
    }
  };

  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="size-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  const list = tab === 'MY' ? myPosts : unlocked;

  return (
    <Container size="content" className="py-10">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[20rem_1fr]">
        {/* 左側：個人資料卡 */}
        <aside className="space-y-4 lg:sticky lg:top-24 lg:h-fit">
          <div className="rounded-[var(--radius-lg)] border border-border/60 bg-card p-6 text-center">
            <Avatar className="mx-auto mb-3 size-20 shadow-glow-primary">
              <AvatarFallback className="text-2xl">
                {user.nickname.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <p className="text-lg font-extrabold tracking-tight text-foreground">{user.nickname}</p>
            <p className="text-xs text-muted-foreground">{user.email}</p>
          </div>

          <div className="rounded-[var(--radius-lg)] border border-amber-brand/30 bg-amber-brand/5 p-5 text-center">
            <div className="flex items-center justify-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-brand/80">
              <Coins className="size-3.5" /> T 幣餘額
            </div>
            <div className="mt-1 text-3xl font-extrabold text-amber-brand">{user.t_coins}</div>
          </div>

          <div className="rounded-[var(--radius-lg)] border border-border/60 bg-card p-5">
            {editing ? (
              <div className="space-y-3">
                <div className="space-y-1">
                  <Label className="text-xs">暱稱</Label>
                  <Input
                    value={formData.nickname}
                    onChange={(e) => setFormData({ ...formData, nickname: e.target.value })}
                    className="h-10"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">現職職稱</Label>
                  <Input
                    value={formData.jobTitle}
                    onChange={(e) => setFormData({ ...formData, jobTitle: e.target.value })}
                    className="h-10"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">公司名稱</Label>
                  <Input
                    value={formData.companyName}
                    onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                    className="h-10"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <Label className="text-xs">總年資</Label>
                    <Input
                      type="number"
                      step="0.1"
                      value={formData.yearsOfExperience}
                      onChange={(e) =>
                        setFormData({ ...formData, yearsOfExperience: Number(e.target.value) })
                      }
                      className="h-10"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">現職年資</Label>
                    <Input
                      type="number"
                      step="0.1"
                      value={formData.currentJobTenure}
                      onChange={(e) =>
                        setFormData({ ...formData, currentJobTenure: Number(e.target.value) })
                      }
                      className="h-10"
                    />
                  </div>
                </div>
                <div className="flex gap-2 pt-2">
                  <Button onClick={handleSave} disabled={saving} variant="default" className="flex-1">
                    {saving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
                    儲存
                  </Button>
                  <Button onClick={() => setEditing(false)} variant="outline">
                    <X className="size-4" /> 取消
                  </Button>
                </div>
              </div>
            ) : (
              <div className="space-y-1.5 text-sm">
                <InfoRow label="現職" value={user.jobTitle ?? '-'} />
                <InfoRow label="公司" value={user.companyName ?? '-'} />
                <InfoRow
                  label="總年資"
                  value={
                    user.yearsOfExperience !== undefined
                      ? `${user.yearsOfExperience} 年`
                      : '-'
                  }
                />
                <InfoRow
                  label="現職年資"
                  value={
                    user.currentJobTenure !== undefined ? `${user.currentJobTenure} 年` : '-'
                  }
                />
                <Button
                  onClick={() => setEditing(true)}
                  variant="outline"
                  className="mt-3 w-full"
                  size="sm"
                >
                  <Pencil className="size-3.5" /> 編輯個人資料
                </Button>
              </div>
            )}
            {message && (
              <p className="mt-3 text-center text-xs font-medium text-emerald-brand">{message}</p>
            )}
          </div>
        </aside>

        {/* 右側：文章列表 */}
        <main>
          <div className="rounded-[var(--radius-lg)] border border-border/60 bg-card overflow-hidden">
            <Tabs value={tab} onValueChange={(v) => setTab(v as typeof tab)} className="gap-0">
              <div className="border-b border-border/60 p-4">
                <TabsList>
                  <TabsTrigger value="MY">
                    <FileText className="size-3.5" /> 我的文章 <span className="ml-1 text-xs opacity-70">{myPosts.length}</span>
                  </TabsTrigger>
                  <TabsTrigger value="UNLOCKED">
                    <Lock className="size-3.5" /> 已解鎖 <span className="ml-1 text-xs opacity-70">{unlocked.length}</span>
                  </TabsTrigger>
                </TabsList>
              </div>
              <TabsContent value={tab} className="p-5">
                {loading ? (
                  <div className="flex justify-center py-12">
                    <Loader2 className="size-6 animate-spin text-muted-foreground" />
                  </div>
                ) : list.length === 0 ? (
                  <EmptyState
                    variant="plain"
                    icon={<Inbox />}
                    title={tab === 'MY' ? '還沒有發布文章' : '還沒有解鎖文章'}
                    description={
                      tab === 'MY'
                        ? '分享你的職場經驗，幫助更多人，並獲得 T 幣獎勵'
                        : '使用 T 幣解鎖更多進階情報'
                    }
                    action={
                      tab === 'MY' ? (
                        <Button asChild variant="gradient">
                          <Link href="/create-post">立即分享</Link>
                        </Button>
                      ) : undefined
                    }
                  />
                ) : (
                  <div className="space-y-3">
                    {list.map((post) => {
                      const href =
                        post.type === 'INTERVIEW'
                          ? `/interviews/${post.id}`
                          : `/work-shares/${post.id}`;
                      const content =
                        post.type === 'INTERVIEW' ? post.interviewExperience : post.workContent;
                      const salary = formatSalary(
                        post.salary,
                        post.salaryUnit,
                        post.bonusAmount,
                        post.yearEndBonusAmount
                      );
                      return (
                        <Link
                          key={post.id}
                          href={href}
                          className="group block rounded-[var(--radius-md)] border border-border/60 bg-card p-4 transition-all hover:border-primary/30 hover:bg-primary/5"
                        >
                          <div className="mb-1 flex items-center justify-between">
                            <span className="text-sm font-bold text-foreground transition-colors group-hover:text-primary">
                              {post.company.name}
                            </span>
                            <span className="text-[10px] text-muted-foreground">
                              {new Date(post.createdAt).toLocaleDateString('zh-TW')}
                            </span>
                          </div>
                          {content && (
                            <p className="mb-2 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                              {truncateContent(content, 100)}
                            </p>
                          )}
                          <div className="text-xs text-muted-foreground">
                            {salary.label}：
                            <span className="font-bold text-emerald-brand">{salary.main}</span>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </div>
        </main>
      </div>
    </Container>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between border-b border-border/50 py-2 last:border-0">
      <span className="text-xs text-muted-foreground">{label}</span>
      <span className="text-sm font-bold text-foreground">{value}</span>
    </div>
  );
}
