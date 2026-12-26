export interface MapArea {
  name: string;
  /** SVG path */
  path: string;
  /** 最大一塊的外框中心與寬高，用來放標籤 */
  x: number;
  y: number;
  w: number;
  h: number;
}

/** 由 scripts/build-maps.mjs 產生 */
export interface MapShape {
  width: number;
  height: number;
  /** 離島外框；不按實際位置與比例 */
  insets: Array<{ x: number; y: number; width: number; height: number }>;
  areas: MapArea[];
}
