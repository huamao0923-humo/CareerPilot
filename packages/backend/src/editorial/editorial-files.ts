import type {
  DepartmentCategoryCode,
  EditorialContent,
} from '@careerpilot/shared';
import { createHash } from 'crypto';
import { readFileSync } from 'fs';
import { join } from 'path';
import { DEPARTMENT_CATEGORIES } from './department-categories.data';
import { ITEM_KEY_MAX } from './editorial-item.entity';

/** 五個 JSON 檔解析後的原始內容，尚未檢查 */
export interface EditorialFiles {
  departments: unknown;
  hiringGuides: unknown;
  companyGuides: unknown;
  companyNotes: unknown;
  rolePrep: unknown;
}

export type EditorialEntry = EditorialContent & {
  itemKey: string;
  stockCode: string | null;
  /** 沒有股票代號的公司改用統一編號找 */
  taxId?: string;
  roleSlugs: string[];
  /** 錯誤訊息與略過清單用的名稱 */
  label: string;
};

export interface ParsedEditorial {
  entries: EditorialEntry[];
  /** 沒有股票代號、無法掛在公司頁的項目 */
  skipped: string[];
  problems: string[];
}

export function readEditorialFiles(): EditorialFiles {
  const read = (name: string): unknown =>
    JSON.parse(readFileSync(join(__dirname, 'data', `${name}.json`), 'utf8'));
  return {
    departments: read('departments'),
    hiringGuides: read('hiring-guides'),
    companyGuides: read('company-guides'),
    companyNotes: read('company-notes'),
    rolePrep: read('role-prep'),
  };
}

type Row = Record<string, unknown>;

function asRow(value: unknown): Row {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new Error('格式不是物件');
  }
  return value as Row;
}

function text(row: Row, field: string): string {
  const value = row[field];
  if (typeof value !== 'string' || !value.trim()) {
    throw new Error(`缺少 ${field}`);
  }
  return value;
}

/** 可以為 null，但欄位必須存在：欄名打錯時不會默默變成沒有資料 */
function nullable<T>(
  row: Row,
  field: string,
  read: (row: Row, field: string) => T,
): T | null {
  return row[field] === null ? null : read(row, field);
}

function url(row: Row, field: string): string {
  const value = text(row, field);
  if (!/^https?:\/\//i.test(value) || !URL.canParse(value)) {
    throw new Error(`${field} 不是 http(s) 網址`);
  }
  return value;
}

function date(row: Row, field: string): string {
  const value = text(row, field);
  const parsed = new Date(`${value}T00:00:00Z`);
  // 轉回來比對，擋掉 2026-02-30 這種日期
  if (
    Number.isNaN(parsed.getTime()) ||
    parsed.toISOString().slice(0, 10) !== value
  ) {
    throw new Error(`${field} 不是 YYYY-MM-DD 日期`);
  }
  return value;
}

function month(row: Row, field: string): string {
  const value = text(row, field);
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(value)) {
    throw new Error(`${field} 不是 YYYY-MM 月份`);
  }
  return value;
}

function monthOrDate(row: Row, field: string): string {
  return text(row, field).length === 7 ? month(row, field) : date(row, field);
}

function oneOf<T extends string>(values: readonly T[]) {
  return (row: Row, field: string): T => {
    const value = text(row, field);
    if (!values.includes(value as T)) {
      throw new Error(`${field} 不接受「${value}」`);
    }
    return value as T;
  };
}

function maybeEmptyList<T>(
  row: Row,
  field: string,
  read: (row: Row, field: string) => T,
): T[] {
  const value = row[field];
  if (!Array.isArray(value)) throw new Error(`缺少 ${field}`);
  return value.map((item: unknown) => read({ [field]: item }, field));
}

function list<T>(
  row: Row,
  field: string,
  read: (row: Row, field: string) => T,
): T[] {
  const items = maybeEmptyList(row, field, read);
  if (items.length === 0) throw new Error(`${field} 是空的`);
  return items;
}

/** 清單內的物件 */
function each<T>(read: (item: Row) => T) {
  return (row: Row, field: string): T => read(asRow(row[field]));
}

const categoryCode = oneOf<DepartmentCategoryCode>(
  DEPARTMENT_CATEGORIES.map(({ code }) => code),
);

type Parser = (row: Row, file: Row) => Omit<EditorialEntry, 'label'>;

// 只挑出 payload 型別有的欄位，檔案裡的其他欄位（例如 reviewer）不進資料庫

const parseDepartments: Parser = (row) => {
  const stockCode = text(row, 'stockCode');
  return {
    kind: 'DEPARTMENTS',
    itemKey: stockCode,
    stockCode,
    roleSlugs: [],
    payload: {
      status: oneOf(['CURRENT', 'HISTORICAL'])(row, 'status'),
      asOf: nullable(row, 'asOf', date),
      readAt: date(row, 'readAt'),
      sourceUrl: url(row, 'sourceUrl'),
      note: nullable(row, 'note', text),
      departments: list(
        row,
        'departments',
        each((item) => {
          if (typeof item.needsReview !== 'boolean') {
            throw new Error('缺少 needsReview');
          }
          return {
            name: text(item, 'name'),
            categories: maybeEmptyList(item, 'categories', categoryCode),
            needsReview: item.needsReview,
          };
        }),
      ),
    },
  };
};

const parseHiringGuide: Parser = (row) => {
  const stockCode = nullable(row, 'stockCode', text);
  const audience = text(row, 'audience');
  return {
    kind: 'HIRING_GUIDE',
    itemKey: `${stockCode}:${audience}`,
    stockCode,
    roleSlugs: [],
    payload: {
      audience,
      steps: list(row, 'steps', text),
      assessments: maybeEmptyList(row, 'assessments', text),
      replyTime: nullable(row, 'replyTime', text),
      summary: text(row, 'summary'),
      caution: nullable(row, 'caution', text),
      sourceUrl: url(row, 'sourceUrl'),
      sourcePublisher: text(row, 'sourcePublisher'),
      sourceDate: nullable(row, 'sourceDate', monthOrDate),
      verifiedAt: date(row, 'verifiedAt'),
    },
  };
};

const parseCompanyGuide: Parser = (row, file) => {
  const stockCode = nullable(row, 'stockCode', text);
  return {
    kind: 'COMPANY_GUIDE',
    itemKey: `${stockCode}`,
    stockCode,
    roleSlugs: [],
    payload: {
      title: text(row, 'title'),
      body: text(row, 'body'),
      writtenAt: date(file, 'writtenAt'),
      factsUsed: list(
        row,
        'factsUsed',
        each((item) => ({
          fact: text(item, 'fact'),
          sourceUrl: url(item, 'sourceUrl'),
        })),
      ),
    },
  };
};

const parseCompanyNotes: Parser = (row, file) => {
  const stockCode = nullable(row, 'stockCode', text);
  const taxId = stockCode === null ? text(row, 'taxId') : undefined;
  return {
    kind: 'COMPANY_NOTES',
    itemKey: stockCode ?? `${taxId}`,
    stockCode,
    taxId,
    roleSlugs: [],
    payload: {
      notes: list(
        row,
        'notes',
        each((item) => ({
          topic: oneOf(['INTERVIEW', 'SALARY'])(item, 'topic'),
          // 大多數重點適用全公司，檔案裡不必逐則寫 null
          department:
            item.department === undefined || item.department === null
              ? null
              : categoryCode(item, 'department'),
          title: text(item, 'title'),
          body: text(item, 'body'),
          sources: list(
            item,
            'sources',
            each((source) => ({
              name: text(source, 'name'),
              url: url(source, 'url'),
            })),
          ),
          evidence: text(item, 'evidence'),
        })),
      ),
      // 個別公司重寫時自己標日期，其他公司不必跟著退回待審
      writtenAt: date('writtenAt' in row ? row : file, 'writtenAt'),
    },
  };
};

const parseRolePrep: Parser = (row, file) => {
  const slug = text(row, 'slug');
  return {
    kind: 'ROLE_PREP',
    itemKey: slug,
    stockCode: null,
    roleSlugs: [slug],
    payload: {
      overview: text(row, 'overview'),
      interviewFocus: text(row, 'interviewFocus'),
      questions: list(
        row,
        'questions',
        each((item) => ({
          question: text(item, 'question'),
          tests: text(item, 'tests'),
        })),
      ),
      prep: list(row, 'prep', text),
      writtenAt: date(file, 'writtenAt'),
    },
  };
};

/** list：檔案中放清單的欄位；names：組成顯示名稱的欄位 */
const SOURCES: Array<{
  file: keyof EditorialFiles;
  title: string;
  list: string;
  names: string[];
  parse: Parser;
}> = [
  {
    file: 'departments',
    title: '部門',
    list: 'companies',
    names: ['companyName'],
    parse: parseDepartments,
  },
  {
    file: 'hiringGuides',
    title: '招募流程',
    list: 'guides',
    names: ['company', 'audience'],
    parse: parseHiringGuide,
  },
  {
    file: 'companyGuides',
    title: '公司導覽',
    list: 'companies',
    names: ['company'],
    parse: parseCompanyGuide,
  },
  {
    file: 'companyNotes',
    title: '公司重點整理',
    list: 'companies',
    names: ['company'],
    parse: parseCompanyNotes,
  },
  {
    file: 'rolePrep',
    title: '職務準備',
    list: 'roles',
    names: ['slug'],
    parse: parseRolePrep,
  },
];

/** 檢查完所有項目才回傳，讓一次匯入就能看到全部問題。代號與 slug 是否存在由匯入時比對。 */
export function parseEditorialFiles(files: EditorialFiles): ParsedEditorial {
  const entries: EditorialEntry[] = [];
  const skipped: string[] = [];
  const problems: string[] = [];

  for (const source of SOURCES) {
    let file: Row;
    let rows: Row[];
    try {
      file = asRow(files[source.file]);
      rows = list(file, source.list, (row, field) => row[field] as Row);
    } catch (error) {
      problems.push(`${source.title}：${(error as Error).message}`);
      continue;
    }
    const keys = new Set<string>();
    rows.forEach((row, index) => {
      const name = source.names
        .map((field) => row?.[field])
        .filter((value) => typeof value === 'string')
        .join(' ');
      const label = `${source.title}第 ${index + 1} 筆（${name}）`;
      try {
        const entry = { ...source.parse(asRow(row), file), label };
        if (
          entry.stockCode === null &&
          (entry.kind === 'HIRING_GUIDE' || entry.kind === 'COMPANY_GUIDE')
        ) {
          skipped.push(label);
          return;
        }
        if (entry.itemKey.length > ITEM_KEY_MAX) {
          throw new Error(`鍵值超過 ${ITEM_KEY_MAX} 字`);
        }
        if (keys.has(entry.itemKey)) {
          throw new Error(`鍵值重複「${entry.itemKey}」`);
        }
        keys.add(entry.itemKey);
        entries.push(entry as EditorialEntry);
      } catch (error) {
        problems.push(`${label}：${(error as Error).message}`);
      }
    });
  }
  return { entries, skipped, problems };
}

/** 內容版本。物件的鍵先排序，所以與檔案中的欄位順序無關 */
export function contentHash(content: {
  payload: unknown;
  companyId: number | null;
  roleSlugs: string[];
}): string {
  const { payload, companyId, roleSlugs } = content;
  const canonical = JSON.stringify(
    { payload, companyId, roleSlugs },
    (_, value: unknown) =>
      typeof value === 'object' && value !== null && !Array.isArray(value)
        ? Object.fromEntries(
            Object.entries(value).sort(([a], [b]) => (a < b ? -1 : 1)),
          )
        : value,
  );
  return createHash('sha256').update(canonical).digest('hex');
}
