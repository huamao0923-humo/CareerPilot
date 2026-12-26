import type { AdminEditorialItem, DepartmentCategoryCode, EditorialContent } from '@careerpilot/shared';
import { ExternalLink } from '@/components/blocks/ExternalLink';
import { Facts } from '@/components/submission/SubmissionContent';
import { Badge } from '@/components/ui/badge';
import { isOutdated } from '@/lib/editorial';
import { formatDate, formatMonth } from '@/lib/format';
import { DEPARTMENT_CATEGORY_LABEL, NOTE_TOPIC_LABEL } from './editorial-labels';

type Payload<K extends EditorialContent['kind']> = Extract<EditorialContent, { kind: K }>['payload'];

const CATEGORY_CODES = Object.keys(DEPARTMENT_CATEGORY_LABEL) as DepartmentCategoryCode[];

/** 公開後會出現的完整內容，加上只給審核員核對用的出處與提醒。 */
export function EditorialContentView({ item }: { item: AdminEditorialItem }) {
  switch (item.kind) {
    case 'DEPARTMENTS':
      return <Departments {...item.payload} />;
    case 'HIRING_GUIDE':
      return <HiringGuideContent {...item.payload} />;
    case 'COMPANY_GUIDE':
      return <CompanyGuideContent {...item.payload} />;
    case 'COMPANY_NOTES':
      return <CompanyNotesContent {...item.payload} />;
    case 'ROLE_PREP':
      return <RolePrepContent {...item.payload} />;
  }
}

function Departments({ status, asOf, readAt, sourceUrl, note, departments }: Payload<'DEPARTMENTS'>) {
  const undecided = departments.filter((department) => department.needsReview);
  const groups = [
    ...CATEGORY_CODES.map((code) => ({
      name: DEPARTMENT_CATEGORY_LABEL[code],
      members: departments.filter((department) => department.categories.includes(code)),
    })),
    { name: '未歸類', members: departments.filter((department) => department.categories.length === 0) },
  ].filter((group) => group.members.length > 0);

  return (
    <>
      <Facts
        items={[
          ['資料狀態', status === 'HISTORICAL' ? '歷史資料，可能已改組' : '現行資料'],
          ['資料時間', asOf ? formatDate(asOf) : '來源未註明'],
          ['讀取來源日期', formatDate(readAt)],
        ]}
      />
      {note && <Text title="資料說明">{note}</Text>}
      <Sources urls={[sourceUrl]} />
      {undecided.length > 0 && (
        <Notice>
          <p>
            <strong>{undecided.length} 個部門待確認歸類。</strong>
            編輯還沒決定這些部門屬於哪一類。現在核可會照目前的歸類公開；要改歸類，請先修改匯入檔再重新匯入。
          </p>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            {undecided.map(({ name, categories }) => (
              <li key={name} className="break-words">
                {name}（目前：{categories.map((code) => DEPARTMENT_CATEGORY_LABEL[code]).join('、') || '未歸類'}）
              </li>
            ))}
          </ul>
        </Notice>
      )}
      <Section title="部門與歸類">
        <dl className="space-y-3">
          {groups.map(({ name, members }) => (
            <div key={name}>
              <dt className="text-xs text-muted-foreground">{name}</dt>
              <dd className="mt-1 flex flex-wrap gap-1.5">
                {members.map((department) => (
                  <Badge
                    key={department.name}
                    variant={department.needsReview ? 'warning' : 'secondary'}
                    className="shrink whitespace-normal"
                  >
                    {department.name}
                    {department.needsReview && '（待確認）'}
                  </Badge>
                ))}
              </dd>
            </div>
          ))}
        </dl>
      </Section>
    </>
  );
}

function HiringGuideContent(guide: Payload<'HIRING_GUIDE'>) {
  const { caution, sourceDate } = guide;
  return (
    <>
      <RecheckHint verifiedAt={guide.verifiedAt} />
      <Facts
        items={[
          ['適用對象', guide.audience],
          ['回覆時間', guide.replyTime ?? '來源未提供'],
          ['來源', guide.sourcePublisher],
          ['來源日期', sourceDate ? formatSourceDate(sourceDate) : '來源未註明'],
          ['查證日期', formatDate(guide.verifiedAt)],
        ]}
      />
      {/* 注意事項裡有時會附上另一個出處 */}
      <Sources urls={[guide.sourceUrl, ...(caution?.match(/https?:\/\/[^\s，。；、）]+/g) ?? [])]} />
      <Section title="流程">
        <List ordered items={guide.steps} />
      </Section>
      {guide.assessments.length > 0 && (
        <Section title="測驗">
          <List items={guide.assessments} />
        </Section>
      )}
      <Text title="摘要">{guide.summary}</Text>
      {caution && <Text title="注意事項">{caution}</Text>}
    </>
  );
}

function CompanyGuideContent({ body, writtenAt, factsUsed }: Payload<'COMPANY_GUIDE'>) {
  return (
    <>
      <Facts items={[['撰寫日期', formatDate(writtenAt)]]} />
      <Text title="內文">{body}</Text>
      <Section title="內文用到的事實與出處">
        <p className="text-xs text-muted-foreground">事實不會公開，只公開不重複的來源網址。</p>
        <ol className="mt-2 divide-y rounded-[var(--radius-sm)] border">
          {factsUsed.map(({ fact, sourceUrl }, index) => (
            <li key={index} className="grid gap-x-4 gap-y-1 p-3 sm:grid-cols-2">
              <span className="break-words">{fact}</span>
              <SourceLink url={sourceUrl} />
            </li>
          ))}
        </ol>
      </Section>
    </>
  );
}

function CompanyNotesContent({ notes, writtenAt }: Payload<'COMPANY_NOTES'>) {
  return (
    <>
      <RecheckHint verifiedAt={writtenAt} />
      <Facts items={[['整理日期', formatDate(writtenAt)]]} />
      <p className="text-xs text-muted-foreground">佐證文字只給審核員核對，不會公開。</p>
      <ol className="divide-y rounded-[var(--radius-sm)] border">
        {notes.map(({ topic, department, title, body, sources, evidence }, index) => (
          <li key={index} className="space-y-2 p-3 break-words">
            <h3 className="font-semibold">
              {NOTE_TOPIC_LABEL[topic]}
              {department && `・${DEPARTMENT_CATEGORY_LABEL[department]}`}：{title}
            </h3>
            <p>{body}</p>
            <p className="text-muted-foreground">佐證：{evidence}</p>
            {sources.map(({ url }) => (
              <SourceLink key={url} url={url} />
            ))}
          </li>
        ))}
      </ol>
    </>
  );
}

function RolePrepContent({ overview, interviewFocus, questions, prep, writtenAt }: Payload<'ROLE_PREP'>) {
  return (
    <>
      <Facts items={[['撰寫日期', formatDate(writtenAt)]]} />
      <Text title="工作內容">{overview}</Text>
      <Text title="面試在看什麼">{interviewFocus}</Text>
      <Section title="練習題（編輯自擬，非企業考題）">
        <ol className="list-decimal space-y-3 pl-5">
          {questions.map(({ question, tests }, index) => (
            <li key={index} className="break-words">
              {question}
              <span className="block text-muted-foreground">想了解：{tests}</span>
            </li>
          ))}
        </ol>
      </Section>
      <Section title="可以怎麼準備">
        <List items={prep} />
      </Section>
    </>
  );
}

function RecheckHint({ verifiedAt }: { verifiedAt: string }) {
  return isOutdated(verifiedAt) ? <Notice>查證日期已超過 180 天，請重新核對來源。</Notice> : null;
}

function Notice({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-[var(--radius-sm)] bg-warning-soft p-3 leading-relaxed text-warning">{children}</div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h3 className="mb-1 font-semibold">{title}</h3>
      {children}
    </section>
  );
}

function Text({ title, children }: { title: string; children: string }) {
  return (
    <Section title={title}>
      <p className="whitespace-pre-wrap break-words">{children}</p>
    </Section>
  );
}

function List({ items, ordered }: { items: string[]; ordered?: boolean }) {
  const Tag = ordered ? 'ol' : 'ul';
  return (
    <Tag className={`space-y-1 pl-5 ${ordered ? 'list-decimal' : 'list-disc'}`}>
      {items.map((text, index) => (
        <li key={index} className="break-words">
          {text}
        </li>
      ))}
    </Tag>
  );
}

function Sources({ urls }: { urls: string[] }) {
  return (
    <Section title="來源網址">
      {urls.map((url) => (
        <SourceLink key={url} url={url} />
      ))}
    </Section>
  );
}

function SourceLink({ url }: { url: string }) {
  return (
    <ExternalLink href={url} className="block break-all text-primary underline underline-offset-2">
      {url}
    </ExternalLink>
  );
}

/** 'YYYY-MM' 或 'YYYY-MM-DD' */
function formatSourceDate(date: string): string {
  return date.length === 7 ? formatMonth(date) : formatDate(date);
}
