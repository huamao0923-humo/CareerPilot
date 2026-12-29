import type { ReactNode } from 'react';
import { HALLS, type Hall } from '@/lib/halls';
import { OrbitShield } from '@/components/brand/OrbitShield';
import { NorthStar, Pathway } from '@/components/brand/Pathway';
import { Container, type Size } from './Container';

interface PageHeaderProps {
  hall?: Hall;
  label?: string;
  scene?: 'company' | 'offer' | 'account' | 'share' | 'dev' | 'jobs' | 'progress';
  /** 與下方內容的 Container 相同，左右才會對齊 */
  size?: Size;
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  children?: ReactNode;
}

const scenes = {
  interview: 'Interview',
  salary: 'Salary',
  company: 'Companies',
  offer: 'Offer',
  share: 'Share',
  account: 'Account',
  dev: 'Development',
  progress: 'Applications',
  jobs: 'Job Map',
  guide: 'CareerPilot',
};

export function PageHeader({ hall, label, scene, size, title, description, actions, children }: PageHeaderProps) {
  const view = scene ?? hall ?? 'guide';
  return (
    <div data-hall={hall} className="hall-banner" data-scene={view}>
      <div className="hall-art" aria-hidden>
        <div className="hall-sky" />
        {(view === 'salary' || view === 'progress') && <Pathway />}
        {(view === 'interview' || view === 'account' || view === 'dev') && <OrbitShield />}
      </div>
      <Container size={size} className="hall-inner">
        <div className="hall-copy">
          <p className="compass-label">
            <NorthStar />
            {label ?? (hall && HALLS[hall].name)}
            <span aria-hidden>{scenes[view]}</span>
          </p>
          <h1>{title}</h1>
          {description && <p className="hall-summary">{description}</p>}
          {children && <div className="hall-search">{children}</div>}
        </div>
        {actions && <div className="hall-actions">{actions}</div>}
      </Container>
    </div>
  );
}
