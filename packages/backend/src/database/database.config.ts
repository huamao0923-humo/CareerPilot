import type { PostgresConnectionOptions } from 'typeorm/driver/postgres/PostgresConnectionOptions';
import { Company } from '../companies/company.entity';
import { OfficialSalary } from '../companies/official-salary.entity';
import '../config/env';
import type { EnvSource } from '../config/env';
import { EditorialItem } from '../editorial/editorial-item.entity';
import { ContentReport } from '../moderation/content-report.entity';
import { ModerationLog } from '../moderation/moderation-log.entity';
import { JobOpening } from '../jobs/job-opening.entity';
import { UserExperience } from '../profile/user-experience.entity';
import { UserProfile } from '../profile/user-profile.entity';
import { ProgressReport } from '../progress/progress-report.entity';
import { QaPost } from '../qa/qa-post.entity';
import { RegisteredCompany } from '../registry/registered-company.entity';
import { JobRole } from '../roles/job-role.entity';
import { OccupationWage } from '../roles/occupation-wage.entity';
import { InterviewReport } from '../submissions/interview-report.entity';
import { SalaryReport } from '../submissions/salary-report.entity';
import { Submission } from '../submissions/submission.entity';
import { UserIdentity } from '../users/user-identity.entity';
import { User } from '../users/user.entity';
import { WorkplaceReport } from '../workplace/workplace-report.entity';
import { Baseline1798156800000 } from './migrations/1798156800000-Baseline';
import { EditorialItems1798243200000 } from './migrations/1798243200000-EditorialItems';
import { JobOpenings1798329600000 } from './migrations/1798329600000-JobOpenings';
import { Exchange1798416000000 } from './migrations/1798416000000-Exchange';
import { CompanyNotes1798502400000 } from './migrations/1798502400000-CompanyNotes';
import { CompanyRegistry1798588800000 } from './migrations/1798588800000-CompanyRegistry';
import { OfficialSalarySource1798675200000 } from './migrations/1798675200000-OfficialSalarySource';
import { UserIdentities1798761600000 } from './migrations/1798761600000-UserIdentities';
import { Workplace1798934400000 } from './migrations/1798934400000-Workplace';
import { RegisteredCompanies1799020800000 } from './migrations/1799020800000-RegisteredCompanies';
import { AdminConsole1799107200000 } from './migrations/1799107200000-AdminConsole';
import { UserProfiles1799193600000 } from './migrations/1799193600000-UserProfiles';
import { OwnerRole1799280000000 } from './migrations/1799280000000-OwnerRole';

const LOCAL_HOSTS = ['localhost', '127.0.0.1', '[::1]'];

/** 應用程式與命令列共用的唯一資料庫設定。 */
export function databaseOptions(): PostgresConnectionOptions {
  return {
    ...connectionOptions(process.env),
    entities: [
      User,
      UserIdentity,
      UserProfile,
      UserExperience,
      Company,
      OfficialSalary,
      OccupationWage,
      JobRole,
      Submission,
      InterviewReport,
      SalaryReport,
      ContentReport,
      ModerationLog,
      EditorialItem,
      JobOpening,
      ProgressReport,
      QaPost,
      WorkplaceReport,
      RegisteredCompany,
    ],
    migrations: [
      Baseline1798156800000,
      EditorialItems1798243200000,
      JobOpenings1798329600000,
      Exchange1798416000000,
      CompanyNotes1798502400000,
      CompanyRegistry1798588800000,
      OfficialSalarySource1798675200000,
      UserIdentities1798761600000,
      Workplace1798934400000,
      RegisteredCompanies1799020800000,
      AdminConsole1799107200000,
      UserProfiles1799193600000,
      OwnerRole1799280000000,
    ],
    synchronize: false,
    // 使用 PostgreSQL 內建的 gen_random_uuid()，不需要安裝任何擴充套件
    uuidExtension: 'pgcrypto',
    installExtensions: false,
    // TypeORM 的錯誤日誌會附上查詢參數（Email、密碼雜湊），錯誤改由 ApiErrorFilter 記錄
    logging: false,
  };
}

export function connectionOptions(source: EnvSource) {
  if (!source.DATABASE_URL?.trim()) {
    throw new Error('缺少必要的環境變數：DATABASE_URL');
  }
  const url = parseUrl(source.DATABASE_URL.trim());
  const isLocal = LOCAL_HOSTS.includes(url.hostname);
  if (
    !isLocal &&
    source.NODE_ENV !== 'production' &&
    source.ALLOW_REMOTE_DB !== '1'
  ) {
    throw new Error(
      `非 production 環境拒絕連線到非本機資料庫（${url.hostname || '未指定主機'}）。確定要連線時請設定 ALLOW_REMOTE_DB=1。`,
    );
  }
  // 逐欄傳入而不是傳 url：pg 會讓網址裡的 ?host= 與 ?sslmode= 蓋過主機檢查與 TLS 驗證。
  return {
    type: 'postgres' as const,
    host: url.hostname.replace(/^\[|\]$/g, ''),
    port: Number(url.port) || 5432,
    username: decodeURIComponent(url.username),
    password: decodeURIComponent(url.password),
    database: decodeURIComponent(url.pathname.slice(1)),
    ssl: isLocal ? false : { rejectUnauthorized: true },
  };
}

function parseUrl(value: string): URL {
  let url: URL | undefined;
  try {
    url = new URL(value);
  } catch {
    // 不附上原始錯誤：內容會帶出含密碼的連線字串
  }
  if (!url || !/^postgres(ql)?:$/.test(url.protocol)) {
    throw new Error('DATABASE_URL 不是有效的 PostgreSQL 連線字串');
  }
  return url;
}
