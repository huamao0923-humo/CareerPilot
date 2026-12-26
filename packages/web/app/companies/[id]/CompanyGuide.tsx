import type { CompanyGuide as Guide } from '@careerpilot/shared';
import { ExternalLink } from '@/components/blocks/ExternalLink';
import { SectionHeader } from '@/components/blocks/SectionHeader';
import { EditorialBadge } from '@/components/editorial/EditorialBadge';
import { displayUrl } from '@/lib/editorial';
import { formatDate } from '@/lib/format';

export function CompanyGuide({ guide }: { guide: Guide | null }) {
  if (!guide) return null;
  return (
    <section>
      <SectionHeader
        title={guide.title}
        description={`依下列來源寫成，不是網友投稿，也不是公司提供。撰寫日期 ${formatDate(guide.writtenAt)}。`}
        action={<EditorialBadge />}
      />
      <div className="rounded-[var(--radius-lg)] border bg-card p-5 md:p-6">
        <div className="max-w-3xl space-y-4 leading-loose break-words">
          {guide.body.split(/\n\s*\n/).map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
        </div>
        <div className="mt-6 border-t pt-4 text-sm text-muted-foreground">
          <h3 className="font-semibold">來源</h3>
          <ul className="mt-1">
            {guide.sources.map((url) => (
              <li key={url}>
                <ExternalLink
                  href={url}
                  className="block truncate py-0.5 underline underline-offset-2 hover:text-foreground"
                >
                  {displayUrl(url)}
                </ExternalLink>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
