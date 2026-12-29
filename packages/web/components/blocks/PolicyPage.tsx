import { AlertTriangle } from 'lucide-react';
import { Container } from './Container';
import { PageHeader } from './PageHeader';

interface PolicyPageProps {
  title: string;
  intro: React.ReactNode;
  children: React.ReactNode;
}

/** 三份政策頁共用版面。草案標示在律師確認前不可移除。 */
export function PolicyPage({ title, intro, children }: PolicyPageProps) {
  return (
    <article>
      <PageHeader title={title} description={intro} />
      <Container className="py-8 md:py-12">
        <div className="max-w-3xl">
          <p className="flex items-center gap-2 rounded-[var(--radius)] bg-warning-soft px-4 py-3 text-sm font-semibold text-warning">
            <AlertTriangle aria-hidden className="size-4 shrink-0" /> 草案，待律師確認
          </p>
          {children}
        </div>
      </Container>
    </article>
  );
}

export function PolicySection({
  id,
  title,
  children,
}: {
  id?: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="mt-10 space-y-3 leading-loose [&_a]:font-medium [&_a]:text-primary [&_a]:underline [&_a]:underline-offset-4 [&_ol]:list-decimal [&_ol]:space-y-1.5 [&_ol]:pl-6 [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-6">
      <h2 className="text-xl font-bold tracking-tight">{title}</h2>
      {children}
    </section>
  );
}

const CONTACT_EMAIL = 'huamao0923@gmail.com';

export function ContactEmail() {
  return <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>;
}

/** 需由營運者補上的資訊，刻意醒目，避免未填就上線。 */
export function ToFill({ children }: { children: React.ReactNode }) {
  return (
    <mark className="rounded-[var(--radius-sm)] bg-warning-soft px-1.5 py-0.5 font-semibold text-warning">
      〔待填：{children}〕
    </mark>
  );
}
