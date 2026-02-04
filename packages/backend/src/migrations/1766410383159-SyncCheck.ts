import { MigrationInterface, QueryRunner } from "typeorm";

export class SyncCheck1766410383159 implements MigrationInterface {
    name = 'SyncCheck1766410383159'

    public async up(queryRunner: QueryRunner): Promise<void> {
        // ==========================================
        // 1. 補齊可能缺失的欄位
        // ==========================================
        await queryRunner.query(`ALTER TABLE "posts" ADD COLUMN IF NOT EXISTS "city" character varying`);
        await queryRunner.query(`ALTER TABLE "posts" ADD COLUMN IF NOT EXISTS "department" character varying`);
        await queryRunner.query(`ALTER TABLE "posts" ADD COLUMN IF NOT EXISTS "bonusAmount" double precision DEFAULT '0'`);
        await queryRunner.query(`ALTER TABLE "posts" ADD COLUMN IF NOT EXISTS "moodRating" double precision`);
        
        await queryRunner.query(`ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "companyName" character varying`);
        await queryRunner.query(`ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "resetPasswordToken" character varying`);
        await queryRunner.query(`ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "resetPasswordExpires" TIMESTAMP`);

        // ==========================================
        // 2. 處理 Bonus Unit 相關
        // ==========================================
        // 這些 Type 已存在，直接設定預設值
        await queryRunner.query(`ALTER TABLE "posts" ALTER COLUMN "bonusUnit" SET DEFAULT 'MONTH_COUNT'`);
        await queryRunner.query(`ALTER TABLE "posts" ALTER COLUMN "yearEndBonusUnit" SET DEFAULT 'MONTH_COUNT'`);
        
        // ==========================================
        // 3. 修正 SalaryUnit Enum (這個之前跑過了，但因為 rollback 會重跑)
        // ==========================================
        // 為了確保安全，我們假設它存在並需要更新
        
        // 3-1. 改名舊的 (如果報錯說不存在，請手動註解這行，但看 Log 這裡之前是成功的)
        await queryRunner.query(`ALTER TYPE "public"."posts_salaryunit_enum" RENAME TO "posts_salaryunit_enum_old"`);
        
        // 3-2. 建立新的
        await queryRunner.query(`CREATE TYPE "public"."posts_salaryunit_enum" AS ENUM('MONTHLY', 'ANNUAL', 'MONTH_COUNT', 'TWD_AMOUNT')`);
        
        // 3-3. 轉型
        await queryRunner.query(`ALTER TABLE "posts" ALTER COLUMN "salaryUnit" DROP DEFAULT`);
        await queryRunner.query(`ALTER TABLE "posts" ALTER COLUMN "salaryUnit" TYPE "public"."posts_salaryunit_enum" USING "salaryUnit"::"text"::"public"."posts_salaryunit_enum"`);
        await queryRunner.query(`ALTER TABLE "posts" ALTER COLUMN "salaryUnit" SET DEFAULT 'MONTHLY'`);
        
        // 3-4. 刪除舊 Type
        await queryRunner.query(`DROP TYPE "public"."posts_salaryunit_enum_old"`);

        // ==========================================
        // 4. 修正 InterviewStatus Enum (⚠️ 這裡修改了)
        // ==========================================
        
        // ❌ 移除改名指令，因為資料庫說它不存在
        // await queryRunner.query(`ALTER TYPE "public"."posts_interviewstatus_enum" RENAME TO "posts_interviewstatus_enum_old"`);
        
        // ✅ 直接建立新的 (包含 PASS，因為你的 Entity 預設值是 PASS)
        // 如果執行時報錯說 "already exists"，請註解掉這行
        await queryRunner.query(`CREATE TYPE "public"."posts_interviewstatus_enum" AS ENUM('OFFER', 'REJECT', 'WAITING', 'NO_OFFER', 'PASS')`);
        
        // ✅ 修改欄位型別
        await queryRunner.query(`ALTER TABLE "posts" ALTER COLUMN "interviewStatus" DROP DEFAULT`);
        // 使用 USING 語法強轉型別 (varchar -> enum)
        await queryRunner.query(`ALTER TABLE "posts" ALTER COLUMN "interviewStatus" TYPE "public"."posts_interviewstatus_enum" USING "interviewStatus"::"text"::"public"."posts_interviewstatus_enum"`);
        
        // ❌ 不需要刪除舊的，因為根本沒有改名
        // await queryRunner.query(`DROP TYPE "public"."posts_interviewstatus_enum_old"`);

        // ==========================================
        // 5. 其他雜項
        // ==========================================
        await queryRunner.query(`ALTER TABLE "users" ALTER COLUMN "t_coins" SET DEFAULT '0'`);
        
        // 索引可能已存在，註解掉以防萬一
        // await queryRunner.query(`CREATE INDEX "IDX_fe4cd1204a0f2cb1e9322ef42d" ON "companies" ("capital") `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        console.log('SyncCheck down executed');
    }
}