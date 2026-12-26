import 'server-only';
import counties from './counties.json';
import towns from './towns.json';
import type { MapShape } from './types';

export const COUNTY_MAP: MapShape = counties;

/** 各縣市的鄉鎮市區界線 */
export const TOWN_MAPS: Record<string, MapShape> = towns;

/** 由北到南，供下拉選單使用 */
export const CITY_NAMES = [
  '基隆市', '台北市', '新北市', '桃園市', '新竹市', '新竹縣', '苗栗縣', '台中市',
  '彰化縣', '南投縣', '雲林縣', '嘉義市', '嘉義縣', '台南市', '高雄市', '屏東縣',
  '宜蘭縣', '花蓮縣', '台東縣', '澎湖縣', '金門縣', '連江縣',
] as const;
