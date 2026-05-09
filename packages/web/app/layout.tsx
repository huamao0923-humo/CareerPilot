import type { Metadata } from 'next';
import { Geist, Noto_Sans_TC } from 'next/font/google';
import './globals.css';
import { AuthProvider } from '@/components/providers/AuthProvider';
import Navbar from '@/components/layout/Navbar';
import { Toaster } from '@/components/ui/sonner';

const geist = Geist({ subsets: ['latin'], variable: '--font-geist', display: 'swap' });
const notoSansTC = Noto_Sans_TC({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-noto-sans-tc',
  display: 'swap',
});

export const metadata: Metadata = {
  title: { default: '台灣職人攻略網', template: '%s | 台灣職人攻略網' },
  description: '全台最真實的職場情報：面試心得、薪資揭露、職場現況',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-TW">
      <body className={`${geist.variable} ${notoSansTC.variable} font-sans antialiased bg-background text-foreground`}>
        <AuthProvider>
          <Navbar />
          {children}
        </AuthProvider>
        <Toaster richColors position="top-center" />
      </body>
    </html>
  );
}
