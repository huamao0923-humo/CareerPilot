import type { AdminLog } from '@careerpilot/shared';
import { logActionLabel, LOG_TARGET_LABEL } from '@/lib/admin-logs';
import { AdminTable } from './AdminTable';

export function LogTable({ logs }: { logs: AdminLog[] }) {
  return (
    <AdminTable label="操作紀錄" columns={['時間', '操作者', '動作', '對象', '說明']}>
      {logs.map((log) => (
        <tr key={log.id} className="align-top">
          <td className="px-4 py-3 whitespace-nowrap tabular-nums text-muted-foreground">{formatTime(log.createdAt)}</td>
          <td className="px-4 py-3 whitespace-nowrap">{log.moderator ?? '已刪除的帳號'}</td>
          <td className="px-4 py-3 font-medium whitespace-nowrap">{logActionLabel(log)}</td>
          <td className="px-4 py-3">
            {log.target ? (
              <>
                <span className="text-muted-foreground">{LOG_TARGET_LABEL[log.target.type]}</span> {log.target.label}
              </>
            ) : (
              <span className="text-muted-foreground">已刪除</span>
            )}
          </td>
          <td className="max-w-sm px-4 py-3 break-words whitespace-pre-line">{log.note}</td>
        </tr>
      ))}
    </AdminTable>
  );
}

/** 台灣時區的 '2026/3/5 14:05' */
function formatTime(iso: string): string {
  return new Date(iso).toLocaleString('zh-TW', {
    timeZone: 'Asia/Taipei',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  });
}
