import { PenLine } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

/** 和「政府資料」、網友投稿區分的標示 */
export function EditorialBadge() {
  return (
    <Badge variant="accent">
      <PenLine aria-hidden /> 編輯整理
    </Badge>
  );
}
