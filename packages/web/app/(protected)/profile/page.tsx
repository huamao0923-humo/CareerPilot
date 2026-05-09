import type { Metadata } from 'next';
import ProfileClient from './ProfileClient';

export const metadata: Metadata = { title: '個人檔' };

export default function ProfilePage() {
  return <ProfileClient />;
}
