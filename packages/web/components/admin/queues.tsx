'use client';

import type { AdminEditorialItem, AdminQaPost, AdminReport, AdminSubmission } from '@careerpilot/shared';
import { Badge } from '@/components/ui/badge';
import { SubmissionStatusBadge } from '@/components/submission/SubmissionStatusBadge';
import { formatDate } from '@/lib/format';
import { REPORT_REASON_LABEL } from '@/lib/labels';
import { QA_KIND_LABEL, REPORT_TARGET_LABEL } from '@/lib/qa';
import { EDITORIAL_KIND_LABEL, editorialTitle } from './editorial-labels';
import { EditorialReview } from './EditorialReview';
import { QaReview } from './QaReview';
import { ReportDetail } from './ReportDetail';
import { ReviewQueue } from './ReviewQueue';
import { SubmissionReview } from './SubmissionReview';

export function SubmissionQueue({
  submissions,
  empty,
}: {
  submissions: AdminSubmission[];
  empty: React.ReactNode;
}) {
  return (
    <ReviewQueue
      items={submissions}
      label="投稿清單"
      empty={empty}
      renderRow={(submission) => (
        <>
          <span className="block truncate font-semibold">{submission.company.name}</span>
          <span className="block truncate">{submission.jobTitle}</span>
          <span className="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
            {formatDate(submission.createdAt)}
            <SubmissionStatusBadge status={submission.status} />
            {submission.openReports > 0 && <Badge variant="destructive">檢舉 {submission.openReports}</Badge>}
            {submission.disputed && <Badge variant="warning">爭議</Badge>}
          </span>
        </>
      )}
      renderDetail={(submission, state) => (
        <SubmissionReview key={submission.id} submission={submission} {...state} />
      )}
    />
  );
}

export function ReportQueue({ reports, empty }: { reports: AdminReport[]; empty: React.ReactNode }) {
  return (
    <ReviewQueue
      items={reports}
      label="檢舉清單"
      empty={empty}
      renderRow={(report) => (
        <>
          <span className="block truncate font-semibold">{REPORT_REASON_LABEL[report.reason]}</span>
          <span className="block truncate">
            {report.submission
              ? `${report.submission.company.name}　${report.submission.jobTitle}`
              : `${REPORT_TARGET_LABEL[report.targetType]}　${report.qaPost?.role.name}`}
          </span>
          <span className="mt-1 block text-xs text-muted-foreground">{formatDate(report.createdAt)}</span>
        </>
      )}
      renderDetail={(report, state) => <ReportDetail key={report.id} report={report} {...state} />}
    />
  );
}

export function QaQueue({ posts, empty }: { posts: AdminQaPost[]; empty: React.ReactNode }) {
  return (
    <ReviewQueue
      items={posts}
      label="問答清單"
      empty={empty}
      renderRow={(post) => (
        <>
          <span className="block truncate font-semibold">{post.role.name}</span>
          <span className="block truncate">{post.body}</span>
          <span className="mt-1.5 flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
            {formatDate(post.createdAt)}
            <Badge variant="outline">{QA_KIND_LABEL[post.kind]}</Badge>
            <SubmissionStatusBadge status={post.status} />
            {post.openReports > 0 && <Badge variant="destructive">檢舉 {post.openReports}</Badge>}
          </span>
        </>
      )}
      renderDetail={(post, state) => <QaReview key={post.id} post={post} {...state} />}
    />
  );
}

export function EditorialQueue({ items, empty }: { items: AdminEditorialItem[]; empty: React.ReactNode }) {
  return (
    <ReviewQueue
      items={items}
      label="編輯內容清單"
      empty={empty}
      renderRow={(item) => {
        const [title, detail] = editorialTitle(item);
        return (
          <>
            <span className="block truncate font-semibold">{title}</span>
            <span className="block truncate">{detail}</span>
            <span className="mt-1.5 flex flex-wrap items-center gap-1.5">
              <Badge variant="outline">{EDITORIAL_KIND_LABEL[item.kind]}</Badge>
              {item.kind === 'DEPARTMENTS' && item.payload.departments.some((department) => department.needsReview) && (
                <Badge variant="warning">有部門待確認</Badge>
              )}
            </span>
          </>
        );
      }}
      renderDetail={(item, state) => <EditorialReview key={item.id} item={item} {...state} />}
    />
  );
}
