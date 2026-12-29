interface AdminTableProps {
  /** 給螢幕閱讀器用 */
  label: string;
  columns: string[];
  children: React.ReactNode;
}

/** 後台的表格外框；畫面窄時左右捲動 */
export function AdminTable({ label, columns, children }: AdminTableProps) {
  return (
    <div
      role="region"
      aria-label={`${label}，可左右捲動`}
      tabIndex={0}
      className="overflow-x-auto rounded-[var(--radius)] border bg-card"
    >
      <table className="w-full min-w-[52rem] text-left text-sm">
        <thead className="border-b bg-muted">
          <tr>
            {columns.map((column) => (
              <th key={column} scope="col" className="px-4 py-2.5 font-semibold whitespace-nowrap">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y">{children}</tbody>
      </table>
    </div>
  );
}
