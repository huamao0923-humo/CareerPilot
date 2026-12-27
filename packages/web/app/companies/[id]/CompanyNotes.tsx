import { ChevronDown } from 'lucide-react';
import type { CompanyNotes as Content, CompanyNoteTopic, DepartmentCategoryCode } from '@careerpilot/shared';
import { DEPARTMENT_CATEGORY_LABEL } from '@/components/admin/editorial-labels';
import { ExternalLink } from '@/components/blocks/ExternalLink';
import { SectionHeader } from '@/components/blocks/SectionHeader';
import { EditorialBadge } from '@/components/editorial/EditorialBadge';
import { formatDate } from '@/lib/format';

const TITLE: Record<CompanyNoteTopic, string> = { INTERVIEW: '面試重點整理', SALARY: '薪資重點整理' };
/** 全公司通用的先列，再依部門類別的固定順序 */
const GROUPS = [null, ...(Object.keys(DEPARTMENT_CATEGORY_LABEL) as DepartmentCategoryCode[])];

export function CompanyNotes({ content, topic }: { content: Content | null; topic: CompanyNoteTopic }) {
  const notes = content?.notes.filter((note) => note.topic === topic) ?? [];
  if (!content || notes.length === 0) return null;
  const groups = GROUPS.flatMap((department) => {
    const items = notes.filter((note) => note.department === department);
    return items.length > 0 ? [{ department, items }] : [];
  });
  const Heading = groups.length > 1 ? 'h4' : 'h3';

  return (
    <section>
      <SectionHeader
        title={TITLE[topic]}
        description={`依公司官網、招考簡章、政府與交易所的公開資料整理，和網友投稿分開計算。整理日期 ${formatDate(content.writtenAt)}。`}
        action={<EditorialBadge />}
      />
      <div className="space-y-6">
        {groups.map(({ department, items }) => (
          <div key={department}>
            {groups.length > 1 && (
              <h3 className="mb-2 text-sm font-semibold text-muted-foreground">
                {department ? DEPARTMENT_CATEGORY_LABEL[department] : '全公司通用'}（{items.length}）
              </h3>
            )}
            <ul className="divide-y overflow-hidden rounded-[var(--radius-lg)] border bg-card">
              {items.map((note) => (
                <li key={note.title}>
                  <details open={note === groups[0].items[0]} className="group">
                    <summary className="flex cursor-pointer list-none items-start justify-between gap-4 px-5 py-4 hover:bg-accent/50 [&::-webkit-details-marker]:hidden">
                      <Heading className="min-w-0 font-semibold break-words">{note.title}</Heading>
                      <ChevronDown
                        aria-hidden
                        className="mt-0.5 size-5 shrink-0 text-muted-foreground transition-transform group-open:rotate-180"
                      />
                    </summary>
                    <div className="px-5 pb-5">
                      <p className="text-sm leading-relaxed break-words">{note.body}</p>
                      <p className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">
                        來源：
                        {note.sources.map(({ name, url }) => (
                          <ExternalLink key={url} href={url} className="underline underline-offset-2 hover:text-foreground">
                            {name}
                          </ExternalLink>
                        ))}
                      </p>
                    </div>
                  </details>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
