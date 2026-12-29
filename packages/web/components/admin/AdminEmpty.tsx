import Link from 'next/link';
import type { Paginated } from '@careerpilot/shared';
import { EmptyState } from '@/components/blocks/EmptyState';
import { Button } from '@/components/ui/button';

/** 處理完最後一頁的項目後，前面幾頁可能還有；只剩一頁時不會有換頁連結 */
export function AdminEmpty({ meta, firstPage }: { meta: Paginated<unknown>['meta']; firstPage: string }) {
  if (meta.total === 0) return <EmptyState title="這份清單是空的" />;
  return (
    <EmptyState
      title="這一頁已經處理完"
      description={`這份清單還有 ${meta.total} 筆。`}
      action={
        <Button asChild variant="outline">
          <Link href={firstPage}>回到第一頁</Link>
        </Button>
      }
    />
  );
}
