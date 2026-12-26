import type { Metadata } from 'next';
import Link from 'next/link';
import { BookOpenCheck } from 'lucide-react';
import type { RoleItem } from '@careerpilot/shared';
import { Container } from '@/components/blocks/Container';
import { EmptyState } from '@/components/blocks/EmptyState';
import { PageHeader } from '@/components/blocks/PageHeader';
import { Button } from '@/components/ui/button';
import { getForVisitor } from '@/lib/backend';
import { withoutOther } from '@/lib/roles';

const DESCRIPTION = '各職務的工作內容、面試重點與練習題，由編輯整理。題目為編輯自擬，非企業考題。';

async function getPreparedRoles(): Promise<RoleItem[]> {
  // 編輯內容下架後要立即消失，所以不用共用快取
  const roles = await getForVisitor<RoleItem[]>('/roles');
  if (!roles) throw new Error('讀不到職務清單');
  return withoutOther(roles).filter(({ hasPrep }) => hasPrep);
}

export async function generateMetadata(): Promise<Metadata> {
  const title = '依職務準備面試';
  const roles = await getPreparedRoles();
  return roles.length > 0 ? { title, description: DESCRIPTION } : { title, robots: { index: false } };
}

export default async function PrepRolesPage() {
  const roles = await getPreparedRoles();

  return (
    <>
      <PageHeader
        hall="interview"
        title="依職務準備面試"
        description={roles.length > 0 && DESCRIPTION}
      />
      <Container className="py-8 md:py-12">
        {roles.length === 0 && (
          <EmptyState
            icon={<BookOpenCheck />}
            title="還沒有職務的準備內容"
            description="編輯整理的內容經審核後會放在這裡。可以先看網友分享的面試心得。"
            action={
              <Button asChild variant="outline">
                <Link href="/interview">看面試心得</Link>
              </Button>
            }
          />
        )}
        <div className="space-y-10">
          {[...new Set(roles.map(({ category }) => category))].map((category) => (
            <section key={category}>
              <h2 className="text-lg font-bold tracking-tight">{category}</h2>
              <ul className="mt-3 grid grid-cols-2 gap-x-5 border-t sm:gap-x-8 lg:grid-cols-3">
                {roles
                  .filter((role) => role.category === category)
                  .map(({ slug, name, interviewCount }) => (
                    <li key={slug} className="border-b">
                      <Link href={`/interview/roles/${slug}`} className="group block h-full py-3.5">
                        <span className="font-semibold underline-offset-4 group-hover:underline">{name}</span>
                        {interviewCount > 0 && (
                          <span className="mt-0.5 block text-sm tabular-nums text-muted-foreground">
                            {interviewCount} 篇面試心得
                          </span>
                        )}
                      </Link>
                    </li>
                  ))}
              </ul>
            </section>
          ))}
        </div>
      </Container>
    </>
  );
}
