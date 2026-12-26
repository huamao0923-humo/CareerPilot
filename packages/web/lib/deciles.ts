/** 全國第 1 到第 9 十分位數（元） */
export const DECILES = [
  370_000, 420_000, 477_000, 530_000, 602_000, 696_000, 839_000, 1_060_000, 1_439_000,
];

/** 落在由低到高的第幾組（1–10）；剛好等於分界點時算較高的一組 */
export function decileGroup(annual: number): number {
  return DECILES.filter((boundary) => annual >= boundary).length + 1;
}

/** 分界點只有九個，只能說區間，不能說精確的百分比 */
export function describeDecile(group: number): string {
  if (group === 1) return '在全國本國籍全時員工最低的 10%';
  if (group === 10) return '在全國本國籍全時員工的前 10%';
  return `高於全國約 ${(group - 1) * 10}%–${group * 10}% 的本國籍全時員工`;
}
