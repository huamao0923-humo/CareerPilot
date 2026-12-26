import type { JobSalaryType } from '@careerpilot/shared';
import { CITIES } from './cities';
import type { JobOpening } from './job-opening.entity';

export type JobRow = Omit<JobOpening, 'importedAt'>;

/** 欄位名稱只取全形括號前的英文代號 */
export type RawJob = Record<string, string>;

const SALARY_TYPES: Array<[label: string, type: JobSalaryType]> = [
  ['月薪', 'MONTHLY'],
  ['部分工時(月薪)', 'MONTHLY'],
  ['時薪', 'HOURLY'],
  ['日薪', 'DAILY'],
  ['論件計酬', 'PIECE'],
  ['依學經歷、證照核薪(每月經常性薪資達4萬元以上)', 'OVER_40K'],
];

/** 家庭看護等個人雇主；列表排在公司後面 */
export const PERSONAL_EMPLOYER = '個人雇主';

/** 超過這個天數沒有更新，視為已經不徵 */
export const STALE_DAYS = 180;
const DAY = 86_400_000;

const HONORIFIC = /(先生|小姐|女士)$/;
/** 三個字以內要以這些字結尾才算商號；「美」「家」等字常見於人名，不列入 */
const SHOP_ENDING = /[店行社廠館坊枋屋所院房鋪舖局校號寺廟糰]$/;
/** 四個字的人名：複姓，或冠上配偶的姓（張陳美玲） */
const LONG_NAME =
  /^(歐陽|司徒|上官|諸葛|張簡|范姜|[陳林黃張李王吳劉蔡楊許鄭謝洪郭邱曾廖賴徐周葉蘇莊呂江何蕭羅高潘簡朱鍾游彭詹胡施沈余盧梁趙顏柯翁魏孫戴范方宋鄧杜傅侯曹薛丁]{2})\p{Script=Han}{2}$/u;

/** 雇主是個人時不顯示姓名；商號後面括號裡的負責人姓名也一併去掉。 */
export function employerName(raw: string): string {
  const name = raw.trim().replace(/[（(]\p{Script=Han}{2,4}[）)]$/u, '');
  const isPerson =
    HONORIFIC.test(name) ||
    (!SHOP_ENDING.test(name) && (name.length <= 3 || LONG_NAME.test(name)));
  return isPerson ? PERSONAL_EMPLOYER : name.slice(0, 100);
}

/** 看起來像電話的數字：手機、市話 9–10 碼，或加上 886；時段（0800-1700）與日期不算 */
const isPhone = (text: string): boolean => {
  const digits = text.replace(/\D/g, '').replace(/^886/, '0');
  return digits.length === 9 || digits.length === 10;
};

/** 職務名稱偶爾夾帶聯絡方式或姓名 */
export function withoutContacts(text: string): string {
  return (
    text
      .replace(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g, '')
      .replace(/[０-９]/g, (digit) =>
        String.fromCharCode(digit.charCodeAt(0) - 0xfee0),
      )
      // 前面是數字或千分位逗號時，0 只是薪資或日期的一部分
      .replace(/(?<![\d,])(?:\+?886|0)[\d\s().-]{7,14}\d/g, (match) =>
        isPhone(match) ? '' : match,
      )
      .replace(/(?<=[系所])\p{Script=Han}{2,4}(?=(老師|教授)(誠徵|徵))/gu, '')
      .replace(/[，,]?意者[^)）]*聯[絡繫]/g, '')
      .replace(
        /[，,.。；;]?(?:[意速請電]*洽|聯[絡繫]人?|[☎📞])[\s:：]*\p{Script=Han}{1,3}?(?:先生|小姐|女士)/gu,
        '',
      )
      .replace(/[（(]\s*[)）]?$/, '')
      .replace(/\s+/g, ' ')
      .trim()
  );
}

/** 20261231 → '2026-12-31'；不是有效日期時為 null */
function parseDate(value: string): string | null {
  const match = /^(\d{4})(\d{2})(\d{2})$/.exec(value);
  if (!match) return null;
  const iso = `${match[1]}-${match[2]}-${match[3]}`;
  const time = Date.parse(`${iso}T00:00:00Z`);
  return !Number.isNaN(time) && new Date(time).toISOString().startsWith(iso)
    ? iso
    : null;
}

function parseAmount(value: string): number | null {
  const amount = Number(value);
  return Number.isInteger(amount) && amount > 0 && amount <= 5_000_000
    ? amount
    : null;
}

/** 缺必要欄位、已截止或太久沒更新的職缺回傳 null。today 為台灣日期 YYYY-MM-DD。 */
export function parseJob(raw: RawJob, today: string): JobRow | null {
  const url = URL.canParse(raw.URL_QUERY) ? new URL(raw.URL_QUERY) : null;
  const id = url?.searchParams.get('HIRE_ID');
  const place = raw.CITYNAME.replaceAll('臺', '台');
  const city = CITIES.find((name) => place.startsWith(name));
  const updatedOn = parseDate(raw.TRANDATE);
  const closesOn = parseDate(raw.STOP_DATE);
  // 來源沒有寫職稱時，原始頁面顯示的是職務小類
  const title = (
    withoutContacts(raw.OCCU_DESC.replace(/^@/, '')) || raw.CJOB_NAME2
  ).slice(0, 100);
  // 不認得的計薪方式不能猜，猜錯會寫成別的薪資
  const salaryType = SALARY_TYPES.find(
    ([label]) => label === raw.SALARYCD,
  )?.[1];
  if (
    !url ||
    url.protocol !== 'https:' ||
    !url.hostname.endsWith('.taiwanjobs.gov.tw') ||
    !id ||
    !/^\d{1,20}$/.test(id) ||
    !city ||
    !title ||
    !updatedOn ||
    !salaryType ||
    !/^\d{2}$/.test(raw.CJOB1_COUNT)
  ) {
    return null;
  }
  if (closesOn && closesOn < today) return null;
  if (Date.parse(today) - Date.parse(updatedOn) > STALE_DAYS * DAY) return null;

  const district = place.slice(city.length);
  const salaryMin = parseAmount(raw.NT_L);
  const salaryMax = parseAmount(raw.NT_U);
  return {
    id,
    title,
    employer: employerName(raw.COMPNAME),
    partTime: raw.WK_TYPE === '兼職',
    categoryCode: raw.CJOB1_COUNT,
    category: raw.CJOB_NAME1.slice(0, 30),
    city,
    // 新竹市、嘉義市的來源沒有細到區
    district:
      !district || district === '不限' || district === city ? null : district,
    salaryType,
    salaryMin,
    salaryMax:
      salaryMin && salaryMax && salaryMax < salaryMin ? null : salaryMax,
    experience: raw.EXPERIENCE.slice(0, 20),
    education: raw.EDGRDESC.slice(0, 20),
    url: url.href.slice(0, 300),
    updatedOn,
    closesOn,
  };
}

/** 來源的 CSV：每個欄位都有雙引號，內文可能換行。 */
export function parseCsv(text: string): RawJob[] {
  const rows: string[][] = [];
  let row: string[] = [];
  for (const [, quoted, plain, end] of text
    .replace(/^\uFEFF/, '')
    .matchAll(/(?:"((?:[^"]|"")*)"|([^",\r\n]*))(,|\r?\n|$)/g)) {
    row.push(quoted?.replaceAll('""', '"') ?? plain ?? '');
    if (end === ',') continue;
    if (row.length > 1) rows.push(row);
    row = [];
  }
  const [header, ...body] = rows;
  if (!header) return [];
  const keys = header.map((name) => name.split('（')[0].trim());
  return body
    .filter((cells) => cells.length === keys.length)
    .map((cells) =>
      Object.fromEntries(keys.map((key, i) => [key, cells[i].trim()])),
    );
}
