import type { Metadata } from 'next';
import ResetPasswordForm from './ResetPasswordForm';

export const metadata: Metadata = { title: '重設密碼' };

export default function ResetPasswordPage() {
  return <ResetPasswordForm />;
}
