import type { Metadata } from 'next';
import { Container } from '@/components/blocks/Container';
import { PageHeader } from '@/components/blocks/PageHeader';
import { OFFICIAL_SOURCES, OPEN_DATA_LICENSE } from '@/lib/sources';

export const metadata: Metadata = {
  title: '資料來源',
  description: '網站上的政府數字、地圖與網友統計各從哪裡來。',
};

const linkClass = 'font-medium text-primary underline underline-offset-4';

export default function SourcesPage() {
  return (
    <>
      <PageHeader title="資料來源" description="網站上的數字從哪裡來。" />
      <Container className="max-w-4xl space-y-12 py-8 md:py-12">
        <section>
          <h2 className="text-xl font-bold">政府公開資料</h2>
          <dl className="mt-4 divide-y rounded-[var(--radius-lg)] border bg-card px-5">
            {Object.values(OFFICIAL_SOURCES).map(({ name, href, usedFor }) => (
              <div key={href} className="grid gap-1 py-4 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] sm:gap-6">
                <dt className="font-semibold text-heading">{usedFor}</dt>
                <dd>
                  <a href={href} target="_blank" rel="noreferrer" className={linkClass}>
                    {name}
                    <span className="sr-only">（在新分頁開啟）</span>
                  </a>
                </dd>
              </div>
            ))}
          </dl>
          <p className="mt-3 text-sm text-muted-foreground">
            依
            <a href={OPEN_DATA_LICENSE.href} target="_blank" rel="noreferrer" className={linkClass}>
              {OPEN_DATA_LICENSE.name}
            </a>
            使用。
          </p>
        </section>
        <section>
          <h2 className="text-xl font-bold">網友投稿與推估</h2>
          <ul className="mt-4 list-disc space-y-1.5 pl-6 leading-loose">
            <li>面試心得與薪資由會員提供，審核後公開，代表個人經驗。公開內容不顯示會員的暱稱與 Email。</li>
            <li>同一家公司或職務至少 3 人投稿，才顯示薪資統計。</li>
            <li>人數不夠時，用政府資料推算，畫面會標「站方推估」。</li>
            <li>標「編輯整理」的內容來自公司官網、招考簡章與政府公開資料，不是網友投稿。</li>
          </ul>
        </section>
        <section>
          <h2 className="text-xl font-bold">地圖</h2>
          <p className="mt-4 leading-loose">
            行政區界線來自內政部國土測繪中心，取自{' '}
            <a href="https://github.com/dkaoster/taiwan-atlas" target="_blank" rel="noreferrer" className={linkClass}>
              taiwan-atlas
            </a>
            （MIT 授權）並經簡化；離島位置與比例經調整。
          </p>
        </section>
      </Container>
    </>
  );
}
