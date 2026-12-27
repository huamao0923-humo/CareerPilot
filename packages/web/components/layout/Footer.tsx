import Link from 'next/link';
import {
  ArrowUp,
  PenLine,
} from 'lucide-react';
import { Container } from '@/components/blocks/Container';
import { Logo } from '@/components/brand/Logo';
import { HALLS } from '@/lib/halls';
import { SITE_NAME, TAGLINE } from '@/lib/site';
import styles from './Footer.module.css';

const tools = [
  HALLS.interview,
  HALLS.salary,
  { href: '/companies', name: '公司搜尋' },
  { href: '/salary/offer', name: 'Offer 比較' },
  { href: '/jobs', name: '職缺地圖' },
  { href: '/salary/map', name: '薪資地圖' },
  { href: '/progress', name: '我的應徵紀錄' },
];

const policies = [
  { href: '/sources', name: '資料來源' },
  { href: '/guidelines', name: '投稿與檢舉規範' },
  { href: '/terms', name: '服務條款' },
  { href: '/privacy', name: '隱私權政策' },
];

export function Footer() {
  return (
    <footer id="footer" className={`on-dark ${styles.footer}`}>
      <div className={styles.horizon} aria-hidden />
      <svg className={styles.orbit} aria-hidden viewBox="0 0 560 320" fill="none">
        <g transform="rotate(-24 225 165)" stroke="currentColor">
          <ellipse cx="225" cy="165" rx="305" ry="88" />
          <ellipse cx="225" cy="165" rx="260" ry="68" opacity=".5" />
          <path d="M225 59Q226 76 241 77Q226 78 225 95Q224 78 209 77Q224 76 225 59Z" />
          <circle cx="89" cy="107" r="2.5" fill="white" />
          <circle cx="409" cy="95" r="2" fill="white" />
          <circle cx="313" cy="230" r="2" fill="white" />
        </g>
      </svg>
      <Container className="relative">
        <div className={styles.columns}>
          <div className={styles.identity}>
            <Link href="/" aria-label={`${SITE_NAME} CareerPilot 首頁`} className={styles.logo}>
              <Logo />
            </Link>
            <strong>{TAGLINE.join('')}</strong>
          </div>
          <nav aria-label="頁尾選單">
            <ul>
              {tools.map(({ href, name }) => (
                <li key={href}>
                  <Link href={href}>{name}</Link>
                </li>
              ))}
            </ul>
          </nav>
          <Link href="/share" className={styles.share}>
            <PenLine aria-hidden size={16} />
            匿名分享經驗
          </Link>
        </div>
        <div className={styles.bottom}>
          <small>
            © {new Date().getFullYear()} {SITE_NAME} CareerPilot
          </small>
          <nav aria-label="規則與資料來源">
            <ul>
              {policies.map(({ href, name }) => (
                <li key={href}>
                  <Link href={href}>{name}</Link>
                </li>
              ))}
            </ul>
          </nav>
          <a href="#main" aria-label="回到頂端" className={styles.top}>
            回到頂端 <ArrowUp size={16} aria-hidden />
          </a>
        </div>
      </Container>
    </footer>
  );
}
