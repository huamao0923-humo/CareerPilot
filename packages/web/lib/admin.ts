import 'server-only';
import { cache } from 'react';
import { notFound } from 'next/navigation';
import type { AdminOverview, Me } from '@careerpilot/shared';
import { getForMember } from './backend';
import { isAdmin, isStaff } from './staff';

/** 後台版面用；一般會員看到的和不存在的頁面一樣 */
export const requireStaff = cache(async (): Promise<Me> => {
  const me = await getForMember<Me>('/me', '/admin');
  if (!me || !isStaff(me)) notFound();
  return me;
});

/** 公司、會員、操作紀錄只給管理員以上 */
export async function requireAdmin(): Promise<Me> {
  const me = await requireStaff();
  if (!isAdmin(me)) notFound();
  return me;
}

/** 會員寫了哪些內容，只給最高管理員 */
export async function requireOwner(): Promise<Me> {
  const me = await requireStaff();
  if (me.role !== 'OWNER') notFound();
  return me;
}

/** 側邊選單的數字與總覽頁共用同一次請求 */
export const getOverview = cache(async (): Promise<AdminOverview> => {
  const overview = await getForMember<AdminOverview>('/admin/overview', '/admin');
  if (!overview) throw new Error('讀不到 /admin/overview');
  return overview;
});

/** 後台清單；404 只會是後端版本不符，直接當成錯誤 */
export async function getAdminList<T>(path: string, returnTo: string): Promise<T> {
  const list = await getForMember<T>(path, returnTo);
  if (!list) throw new Error(`讀不到 ${path}`);
  return list;
}
