import Link from 'next/link';
import {
  ArrowUp,
  ArrowUpRight,
  BriefcaseBusiness,
  ChartNoAxesCombined,
  ClipboardList,
  MapPinned,
  MessagesSquare,
  PenLine,
  Scale,
  Search,
} from 'lucide-react';
import { Container } from '@/components/blocks/Container';
import { Logo } from '@/components/brand/Logo';
import { NorthStar } from '@/components/brand/Pathway';
import { HALLS } from '@/lib/halls';
import { SITE_NAME, TAGLINE } from '@/lib/site';
import { OFFICIAL_SOURCES, OPEN_DATA_LICENSE } from '@/lib/sources';
import styles from './Footer.module.css';

const tools = [
  { ...HALLS.interview, Icon: MessagesSquare },
  { ...HALLS.salary, Icon: ChartNoAxesCombined },
  { href: '/companies', name: '公司搜尋', Icon: Search },
  { href: '/salary/offer', name: 'Offer 比較', Icon: Scale },
  { href: '/jobs', name: '職缺地圖', Icon: BriefcaseBusiness },
  { href: '/salary/map', name: '薪資地圖', Icon: MapPinned },
  { href: '/progress', name: '我的應徵紀錄', Icon: ClipboardList },
];

const policies = [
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
            <p>
              <strong>{TAGLINE.join('')}</strong>
              面試心得與職務薪資由網友匿名分享，經人工審核後公開，內容代表投稿者的個人經驗。
            </p>
            <Link href="/share" className={styles.share}>
              <PenLine aria-hidden size={16} />
              匿名分享經驗
            </Link>
          </div>
          <nav aria-label="職涯工具">
            <h2>
              <NorthStar />
              職涯工具
            </h2>
            <ul>
              {tools.map(({ href, name, Icon }) => (
                <li key={href}>
                  <Link href={href}>
                    <Icon aria-hidden size={16} />
                    {name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-label="規則與政策">
            <h2>
              <NorthStar />
              規則與政策
            </h2>
            <ul>
              {policies.map(({ href, name }) => (
                <li key={href}>
                  <Link href={href}>{name}</Link>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-label="官方資料來源" className={styles.sources}>
            <h2>
              <NorthStar />
              官方資料來源
            </h2>
            <ul>
              {Object.values(OFFICIAL_SOURCES).map(({ name, href }) => (
                <li key={href}>
                  <a href={href} target="_blank" rel="noreferrer">
                    {name}
                    <ArrowUpRight size={15} aria-hidden />
                    <span className="sr-only">另開分頁</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <div className={styles.bottom}>
          <small>
            © {new Date().getFullYear()} {SITE_NAME} CareerPilot
          </small>
          <a href={OPEN_DATA_LICENSE.href} target="_blank" rel="noreferrer">
            {OPEN_DATA_LICENSE.name}
            <ArrowUpRight size={14} aria-hidden />
            <span className="sr-only">另開分頁</span>
          </a>
          <a href="#main" aria-label="回到頂端" className={styles.top}>
            回到頂端 <ArrowUp size={16} aria-hidden />
          </a>
        </div>
      </Container>
    </footer>
  );
}
