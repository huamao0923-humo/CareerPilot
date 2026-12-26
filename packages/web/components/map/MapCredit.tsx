/** 行政區界線的出處；taiwan-atlas 為 MIT 授權，需保留標示 */
export function MapCredit() {
  return (
    <p className="text-xs text-muted-foreground">
      行政區界線來自內政部國土測繪中心，取自{' '}
      <a
        href="https://github.com/dkaoster/taiwan-atlas"
        target="_blank"
        rel="noreferrer"
        className="underline underline-offset-2 hover:text-foreground"
      >
        taiwan-atlas
      </a>
      （MIT 授權）並經簡化；離島位置與比例經調整。
    </p>
  );
}
