import type { Metadata } from 'next';
import Link from 'next/link';
import { Inter, JetBrains_Mono, Noto_Sans_TC } from 'next/font/google';
import './globals.css';
import './brand.css';
import './home.css';
import './motion.css';
import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/layout/Navbar';
import { SiteChrome } from '@/components/layout/SiteChrome';
import { AuthProvider } from '@/components/providers/AuthProvider';
import { Toaster } from '@/components/ui/sonner';
import { SITE_NAME, SITE_URL } from '@/lib/site';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });
const jetbrainsMono = JetBrains_Mono({ subsets: ['latin'], variable: '--font-jetbrains-mono' });
const notoSansTC = Noto_Sans_TC({ subsets: ['latin'], variable: '--font-noto-sans-tc' });

const description =
  '準備面試時看網友分享的流程與考題；評估 Offer 時對照上市櫃公司非主管薪資中位數與各職稱薪資。';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${SITE_NAME}｜面試心得與薪資查詢`, template: `%s｜${SITE_NAME}` },
  description,
  // './' 會依各頁路徑展開，且不含查詢字串，篩選與排序頁因此都指回同一個網址
  alternates: { canonical: './' },
  openGraph: { siteName: SITE_NAME, locale: 'zh_TW', type: 'website', url: './' },
  twitter: { card: 'summary_large_image' },
  formatDetection: { telephone: false },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-Hant-TW">
      <body className={`${inter.variable} ${jetbrainsMono.variable} ${notoSansTC.variable} flex flex-col font-sans max-lg:pb-[calc(60px+env(safe-area-inset-bottom))] max-lg:has-[[data-admin]]:pb-0`}>
        <a
          href="#main"
          className="sr-only z-[60] rounded-[var(--radius)] bg-primary px-4 py-2 text-primary-foreground focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          跳到主要內容
        </a>
        <AuthProvider>
          <SiteChrome header={<Navbar />} footer={<Footer />}>
            {children}
          </SiteChrome>
          {process.env.NODE_ENV === 'development' && (
            <Link
              href="/dev"
              className="pilot-primary fixed right-4 bottom-4 z-40 hidden rounded-full border border-white/60 px-4 py-2 text-xs font-semibold text-white shadow-lift lg:block"
            >
              測試入口
            </Link>
          )}
        </AuthProvider>
        <Toaster position="top-center" />
      </body>
    </html>
  );
}
