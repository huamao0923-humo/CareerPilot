import type { SubmissionStatus } from '@careerpilot/shared';
import { Badge } from '@/components/ui/badge';
import { SUBMISSION_STATUS_LABEL } from '@/lib/labels';

const VARIANT = {
  PENDING: 'secondary',
  PUBLISHED: 'success',
  REJECTED: 'destructive',
  HIDDEN: 'warning',
} as const;

export function SubmissionStatusBadge({ status }: { status: SubmissionStatus }) {
  return <Badge variant={VARIANT[status]}>{SUBMISSION_STATUS_LABEL[status]}</Badge>;
}
