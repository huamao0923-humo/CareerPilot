import Link from 'next/link';

/** 行政區界線的出處；taiwan-atlas 為 MIT 授權，需保留標示，完整說明在 /sources */
export function MapCredit() {
  return (
    <p className="text-xs text-muted-foreground">
      地圖：
      <Link href="/sources" className="underline underline-offset-2 hover:text-foreground">
        國土測繪中心、taiwan-atlas
      </Link>
    </p>
  );
}
