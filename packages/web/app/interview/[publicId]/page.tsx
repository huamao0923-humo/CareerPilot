import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { AlertTriangle, ArrowLeft } from 'lucide-react';
import type { InterviewDetail } from '@careerpilot/shared';
import { Container } from '@/components/blocks/Container';
import { ResultBadge } from '@/components/interview/InterviewCard';
import { ReportDialog } from '@/components/report/ReportDialog';
import { getForVisitor } from '@/lib/backend';
import { formatPeriod, formatPreview } from '@/lib/format';
import { companyHref } from '@/lib/halls';
import { LockedNotice } from './LockedNotice';

interface Props {
  params: Promise<{ publicId: string }>;
}

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

async function getInterview({ params }: Props): Promise<InterviewDetail> {
  const { publicId } = await params;
  const interview = UUID.test(publicId)
    ? await getForVisitor<InterviewDetail>(`/interviews/${publicId}`)
    : null;
  if (!interview) notFound();
  return interview;
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { company, role, jobTitle, preview } = await getInterview(props);
  return { title: `${company.name} ${jobTitle ?? role.name} 面試心得`, description: preview };
}

export default async function InterviewPage(props: Props) {
  const interview = await getInterview(props);
  const { publicId, company, role, jobTitle, city, rounds, questions, advice } = interview;

  const facts: Array<[label: string, value: React.ReactNode]> = [
    ['職務', role.name],
    ['面試時間', formatPeriod(interview.interviewPeriod)],
    ['難度', `${interview.difficulty} / 5`],
    ...(rounds ? [['面試關卡', `${rounds} 關`] as [string, string]] : []),
    ...(city ? [['工作地點', city] as [string, string]] : []),
    ['公開時間', formatPeriod(interview.publishedPeriod)],
  ];

  return (
    <Container size="content" className="py-8 md:py-12">
      <Link
        href="/interview"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft aria-hidden className="size-4" /> 面試心得
      </Link>

      <article className="reading-panel mt-5">
        <header>
          <Link
            href={companyHref(company.id, 'interview')}
            className="font-semibold text-primary underline-offset-4 hover:underline"
          >
            {company.name}
          </Link>
          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-2">
            <h1 className="min-w-0 text-2xl font-bold tracking-tight break-words md:text-3xl">
              {jobTitle ?? role.name} 面試心得
            </h1>
            <ResultBadge result={interview.result} />
          </div>
          {interview.disputed && (
            <p className="mt-4 flex items-start gap-2 rounded-[var(--radius)] bg-warning-soft p-3 text-sm leading-relaxed text-warning">
              <AlertTriangle aria-hidden className="mt-0.5 size-4 shrink-0" />
              <span>
                <strong>涉及爭議：</strong>
                有人對這篇內容的真實性提出質疑，我們還無法判斷，請自行斟酌。
                <Link href="/guidelines#disputed" className="underline underline-offset-2">
                  標註的意思
                </Link>
              </span>
            </p>
          )}
          <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-4 border-y py-5 sm:grid-cols-3">
            {facts.map(([label, value]) => (
              <div key={label}>
                <dt className="text-sm text-muted-foreground">{label}</dt>
                <dd className="mt-0.5 font-medium tabular-nums">{value}</dd>
              </div>
            ))}
          </dl>
          {jobTitle === null && (
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              這家公司公開的面試心得還沒滿 3 位作者（只算 Email 已驗證的人），所以不顯示職稱與城市，時間也只寫到半年，避免投稿者被認出來。
            </p>
          )}
        </header>

        <Section title="面試流程">
          {/* locked 時只有伺服器截好的前 60 字 */}
          <p className="leading-loose break-words whitespace-pre-line">
            {interview.locked ? formatPreview(interview.preview) : interview.process}
          </p>
        </Section>

        {interview.locked && (
          <LockedNotice publicId={publicId} questionCount={interview.questionCount} />
        )}
        {questions && (
          <Section title="考題">
            {questions.length > 0 ? (
              <ol className="list-decimal space-y-2 pl-6 leading-loose">
                {questions.map((question, index) => (
                  <li key={index} className="break-words">
                    {question}
                  </li>
                ))}
              </ol>
            ) : (
              <p className="text-muted-foreground">投稿者沒有提供考題。</p>
            )}
          </Section>
        )}
        {advice && (
          <Section title="給後來的人">
            <p className="leading-loose break-words whitespace-pre-line">{advice}</p>
          </Section>
        )}

        <footer className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t pt-4">
          <p className="text-sm text-muted-foreground">網友匿名投稿，為個人經驗，不代表公司立場。</p>
          <ReportDialog targetType="INTERVIEW" publicId={publicId} />
        </footer>
      </article>
    </Container>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-8">
      <h2 className="section-heading mb-3">{title}</h2>
      {children}
    </section>
  );
}
