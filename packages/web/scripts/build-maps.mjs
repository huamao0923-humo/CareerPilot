/**
 * 把 taiwan-atlas 的 towns-10t.json 轉成頁面直接使用的 SVG 路徑，行政區調整時才需要重跑。
 * 用法：node scripts/build-maps.mjs <towns-10t.json>
 * 來源：https://github.com/dkaoster/taiwan-atlas（MIT），衍生自內政部國土測繪中心界線圖資。
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const input = process.argv[2];
if (!input) throw new Error('用法：node scripts/build-maps.mjs <towns-10t.json>');
const topology = JSON.parse(readFileSync(input, 'utf8'));
const outDir = join(import.meta.dirname, '../lib/maps');

const LON_SCALE = Math.cos((23.7 * Math.PI) / 180);
const { scale, translate } = topology.transform;
/** 解開差分編碼，並換成 x 向右、y 向下的平面座標（單位：緯度） */
const arcs = topology.arcs.map((arc) => {
  let x = 0;
  let y = 0;
  return arc.map(([dx, dy]) => {
    x += dx;
    y += dy;
    return [(x * scale[0] + translate[0]) * LON_SCALE, -(y * scale[1] + translate[1])];
  });
});

/** Douglas–Peucker；以共用邊界為單位簡化，相鄰行政區才不會出現縫隙 */
function simplify(points, tolerance) {
  if (points.length < 3) return points;
  const [ax, ay] = points[0];
  const [bx, by] = points.at(-1);
  const length = Math.hypot(bx - ax, by - ay);
  let farthest = 0;
  let distance = 0;
  points.forEach(([x, y], i) => {
    const d = length
      ? Math.abs((bx - ax) * (ay - y) - (ax - x) * (by - ay)) / length
      : Math.hypot(x - ax, y - ay);
    if (d > distance) [farthest, distance] = [i, d];
  });
  if (distance <= tolerance) return [points[0], points.at(-1)];
  return [
    ...simplify(points.slice(0, farthest + 1), tolerance),
    ...simplify(points.slice(farthest), tolerance).slice(1),
  ];
}

function toShape(geometry, tolerance = 0) {
  const { type, arcs: parts, properties } = geometry;
  const ringPoints = (ring) =>
    ring.flatMap((index, i) => {
      const source = tolerance ? simplify(arcs[index < 0 ? ~index : index], tolerance) : arcs[index < 0 ? ~index : index];
      const arc = index < 0 ? source.toReversed() : source;
      return i === 0 ? arc : arc.slice(1);
    });
  const polygons = type === 'Polygon' ? [parts] : parts;
  return { geometry, properties, rings: polygons.flat().map(ringPoints) };
}

const area = (ring) =>
  Math.abs(ring.reduce((sum, [x, y], i) => {
    const [nx, ny] = ring[(i + 1) % ring.length];
    return sum + x * ny - nx * y;
  }, 0)) / 2;

function bounds(shapes) {
  const points = shapes.flatMap(({ rings }) => rings.flat());
  const xs = points.map(([x]) => x);
  const ys = points.map(([, y]) => y);
  const min = (values) => values.reduce((a, b) => Math.min(a, b));
  const max = (values) => values.reduce((a, b) => Math.max(a, b));
  return { x0: min(xs), x1: max(xs), y0: min(ys), y1: max(ys) };
}

/** 等比例縮放並置中到指定的框 */
function fit(shapes, { x, y, width, height }) {
  const box = bounds(shapes);
  const k = Math.min(width / (box.x1 - box.x0), height / (box.y1 - box.y0));
  const dx = x + (width - k * (box.x1 - box.x0)) / 2;
  const dy = y + (height - k * (box.y1 - box.y0)) / 2;
  const project = ([px, py]) => [(px - box.x0) * k + dx, (py - box.y0) * k + dy];
  return { project, tolerance: 0.45 / k };
}

const round = (value) => Math.round(value * 10) / 10;

function toPath(rings, project) {
  return rings
    .map((ring) => {
      const points = [];
      for (const point of ring.map(project)) {
        const text = point.map(round).join(',');
        if (text !== points.at(-1)) points.push(text);
      }
      return points.length > 2 ? `M${points.join('L')}Z` : '';
    })
    .join('');
}

/** 標籤放在最大那塊的外框中心 */
function labelPoint(rings, project) {
  const largest = rings.reduce((a, b) => (area(a) > area(b) ? a : b));
  const { x0, x1, y0, y1 } = bounds([{ rings: [largest.map(project)] }]);
  return { x: round((x0 + x1) / 2), y: round((y0 + y1) / 2), w: Math.round(x1 - x0), h: Math.round(y1 - y0) };
}

const name = (text) => text.replaceAll('臺', '台');
const toArea = (label, { geometry }, { project, tolerance }) => {
  const { rings } = toShape(geometry, tolerance);
  return { name: name(label), path: toPath(rings, project), ...labelPoint(rings, project) };
};

const counties = topology.objects.counties.geometries.map((g) => toShape(g));
const towns = topology.objects.towns.geometries.map((g) => toShape(g));

// 離島距離太遠，畫在左側各自的框裡，不按實際位置與比例
const INSETS = {
  連江縣: { x: 8, y: 20, width: 84, height: 70 },
  金門縣: { x: 8, y: 135, width: 84, height: 60 },
  澎湖縣: { x: 8, y: 245, width: 84, height: 90 },
};
const main = counties.filter(({ properties }) => !(properties.COUNTYNAME in INSETS));
const mainFit = fit(main, { x: 104, y: 8, width: 308, height: 564 });
writeFileSync(
  join(outDir, 'counties.json'),
  JSON.stringify({
    width: 420,
    height: 580,
    insets: Object.values(INSETS),
    areas: counties.map((shape) => {
      const inset = INSETS[shape.properties.COUNTYNAME];
      const frame = inset
        ? fit([shape], { x: inset.x + 8, y: inset.y + 8, width: inset.width - 16, height: inset.height - 16 })
        : mainFit;
      return toArea(shape.properties.COUNTYNAME, shape, frame);
    }),
  }),
);

const townMaps = counties.map((county) => {
  const { COUNTYNAME, COUNTYCODE } = county.properties;
  const shapes = towns.filter(({ properties }) => properties.COUNTYCODE === COUNTYCODE);
  const frame = fit(shapes, { x: 8, y: 8, width: 464, height: 464 });
  return [
    name(COUNTYNAME),
    {
      width: 480,
      height: 480,
      insets: [],
      areas: shapes.map((shape) => toArea(shape.properties.TOWNNAME, shape, frame)),
    },
  ];
});
writeFileSync(join(outDir, 'towns.json'), JSON.stringify(Object.fromEntries(townMaps)));
console.log(`已產生 ${counties.length} 個縣市、${towns.length} 個鄉鎮市區`);
