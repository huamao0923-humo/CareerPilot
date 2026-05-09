import type { Metadata } from 'next';
import ForgotPasswordForm from './ForgotPasswordForm';

export const metadata: Metadata = { title: '忘記密碼' };

export default function ForgotPasswordPage() {
  return <ForgotPasswordForm />;
}
