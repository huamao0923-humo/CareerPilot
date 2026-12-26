import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { BookOpenCheck, MessageCircleQuestion } from 'lucide-react';
import type { RoleDetail, RolePrep, RoleQa } from '@careerpilot/shared';
import { Container } from '@/components/blocks/Container';
import { EmptyState } from '@/components/blocks/EmptyState';
import { InviteLink } from '@/components/blocks/InviteLink';
import { PageHeader } from '@/components/blocks/PageHeader';
import { Pagination } from '@/components/blocks/Pagination';
import { SectionHeader } from '@/components/blocks/SectionHeader';
import { EditorialBadge } from '@/components/editorial/EditorialBadge';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { getForVisitor } from '@/lib/backend';
import { formatDate } from '@/lib/format';
import { OTHER_ROLE_SLUG } from '@/lib/roles';
import { buildHref, pageParam, type SearchParams } from '@/lib/search-params';
import { QaForm } from './QaForm';
import { ReaderAnswers, ReaderQuestions } from './ReaderPosts';

type Props = { params: Promise<{ slug: string }>; searchParams: SearchParams };

async function getRole(params: Props['params']): Promise<RoleDetail> {
  const { slug } = await params;
  const role =
    /^[a-z0-9-]+$/.test(slug) && slug !== OTHER_ROLE_SLUG
      ? await getForVisitor<RoleDetail>(`/roles/${slug}`)
      : null;
  return role ?? notFound();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const role = await getRole(params);
  return {
    title: `${role.name}面試準備`,
    description: `${role.name}的工作內容、面試重點與練習題，由編輯整理，和網友投稿的面試心得分開。`,
    robots: role.prep ? undefined : { index: false },
  };
}

export default async function RolePrepPage({ params, searchParams }: Props) {
  const role = await getRole(params);
  const { slug, name, aliases, prep, interviewCount } = role;
  const page = pageParam((await searchParams).page);
  const qa = await getForVisitor<RoleQa>(buildHref(`/roles/${slug}/qa`, { page }));
  if (!qa) throw new Error('讀不到職務問答');

  return (
    <>
      <PageHeader
        hall="interview"
        title={`${name}面試準備`}
        description={aliases.length > 0 && `也叫：${aliases.join('、')}`}
        actions={
          <Button asChild>
            <Link href="/share?from=interview">分享我的面試</Link>
          </Button>
        }
      />
      <Container className="space-y-12 py-8 md:py-12">
        {prep ? (
          <Prep slug={slug} prep={prep} practice={qa.practice} />
        ) : (
          <EmptyState
            icon={<BookOpenCheck />}
            title="這個職務還沒有準備內容"
            description="可以先看下面的網友提問、心得與薪資。"
          />
        )}
        <Questions slug={slug} qa={qa} page={page} hasPrep={prep !== null} />
        <section>
          <SectionHeader title="這個職務的其他資料" />
          <ul className="flex flex-col gap-x-8 gap-y-3 font-semibold text-primary sm:flex-row sm:flex-wrap [&_a]:underline-offset-4 [&_a:hover]:underline">
            <li>
              <Link href={`/interview?role=${slug}`}>
                {interviewCount > 0 ? `看 ${interviewCount} 篇網友面試心得` : '網友面試心得（還沒有人分享）'}
              </Link>
            </li>
            <li>
              <Link href={`/salary/roles/${slug}`}>看{name}薪資</Link>
            </li>
            <li>
              <Link href="/share?from=interview">分享我的面試</Link>
            </li>
          </ul>
        </section>
      </Container>
    </>
  );
}

interface QuestionsProps {
  slug: string;
  qa: RoleQa;
  page: number;
  hasPrep: boolean;
}

function Questions({ slug, qa: { questions, acceptingQuestions }, page, hasPrep }: QuestionsProps) {
  const { data, meta } = questions;
  const path = `/interview/roles/${slug}`;
  return (
    <section id="qa">
      <SectionHeader
        title="網友提問"
        description="提問和回答都是網友寫的，審核員看過才公開。不要寫公司名稱、人名或考題原文；想分享某家公司的面試，請改投面試心得。"
        action={<InviteLink path={path} label="複製連結，邀請朋友來回答" />}
      />
      <div className="space-y-6">
        {acceptingQuestions ? (
          <QaForm slug={slug} anchor="qa" />
        ) : (
          <p className="rounded-[var(--radius)] bg-muted p-4 text-sm leading-relaxed">
            目前暫停收新的提問，已公開的提問{hasPrep && '和練習題'}仍然可以回答。
          </p>
        )}
        {data.length > 0 ? (
          <ReaderQuestions slug={slug} questions={data} />
        ) : meta.total > 0 ? (
          <EmptyState
            title={`沒有第 ${page} 頁`}
            action={
              <Button asChild variant="outline">
                <Link href={`${path}#qa`}>回到第一頁</Link>
              </Button>
            }
          />
        ) : (
          <EmptyState
            icon={<MessageCircleQuestion />}
            title="還沒有公開的網友提問"
            description={
              hasPrep
                ? '可以先挑一題練習題，寫下你會怎麼答，給正在準備的人參考。'
                : acceptingQuestions && '對這個職務的工作或面試有疑問，可以在這裡問。'
            }
            action={
              hasPrep && (
                <Button asChild variant="outline">
                  <Link href="#practice">回答練習題</Link>
                </Button>
              )
            }
          />
        )}
      </div>
      <Pagination meta={meta} pathname={path} hash="qa" />
    </section>
  );
}

interface PrepProps {
  slug: string;
  prep: RolePrep;
  practice: RoleQa['practice'];
}

function Prep({ slug, prep, practice }: PrepProps) {
  return (
    <>
      <section>
        <SectionHeader
          title="工作內容與面試重點"
          description={`不是網友投稿。撰寫日期 ${formatDate(prep.writtenAt)}。`}
          action={<EditorialBadge />}
        />
        <div className="grid gap-4 lg:grid-cols-2">
          {[
            ['工作內容', prep.overview],
            ['面試重點', prep.interviewFocus],
          ].map(([title, text]) => (
            <div key={title} className="rounded-[var(--radius-lg)] border bg-card p-5 md:p-6">
              <h3 className="font-semibold">{title}</h3>
              <p className="mt-2 leading-loose break-words whitespace-pre-line">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="practice">
        <SectionHeader title="練習題" description={<Badge variant="accent">編輯自擬，非企業考題</Badge>} />
        <p className="-mt-2 mb-5 max-w-3xl text-sm leading-relaxed text-muted-foreground">
          每一題都可以寫下你會怎麼答，審核後公開。題目下方標「網友回答」的是讀者寫的，不是編輯提供的答案。
        </p>
        <ol className="divide-y rounded-[var(--radius-lg)] border bg-card">
          {prep.questions.map(({ question, tests }, index) => {
            const answers = practice.find((item) => item.question === question)?.answers;
            return (
              <li key={index} id={`practice-${index + 1}`} className="p-5">
                <div className="flex gap-3">
                  <span className="grid size-7 shrink-0 place-items-center rounded-full bg-accent text-sm font-bold tabular-nums text-accent-foreground">
                    {index + 1}
                  </span>
                  <div className="max-w-3xl min-w-0 leading-relaxed break-words">
                    <h3 className="font-semibold">{question}</h3>
                    <p className="mt-1.5 text-sm text-muted-foreground">想了解：{tests}</p>
                  </div>
                </div>
                <div className="mt-4 max-w-3xl space-y-4 sm:ml-10">
                  {answers && <ReaderAnswers answers={answers} />}
                  <QaForm slug={slug} answerTo={{ question }} anchor={`practice-${index + 1}`} />
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      <section>
        <SectionHeader title="可以怎麼準備" />
        <ul className="max-w-3xl list-disc space-y-2 pl-6 leading-loose break-words marker:text-hall">
          {prep.prep.map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>
      </section>
    </>
  );
}
