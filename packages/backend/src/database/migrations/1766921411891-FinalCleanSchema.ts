// Path: src/database/migrations/1766921411891-FinalCleanSchema.ts
import { MigrationInterface, QueryRunner } from "typeorm";

export class FinalCleanSchema1766921411891 implements MigrationInterface {
    name = 'FinalCleanSchema1766921411891'

    public async up(queryRunner: QueryRunner): Promise<void> {
        // --- 1. Companies 表格修復 ---
        // 先嘗試刪除舊欄位（如果存在），確保型別重新定義正確
        await queryRunner.query(`ALTER TABLE "companies" DROP COLUMN IF EXISTS "reviewCount"`);
        
        await queryRunner.query(`ALTER TABLE "companies" ADD COLUMN IF NOT EXISTS "stockCode" character varying`);
        await queryRunner.query(`ALTER TABLE "companies" ADD COLUMN IF NOT EXISTS "industry" character varying`);
        await queryRunner.query(`ALTER TABLE "companies" ADD COLUMN IF NOT EXISTS "capital" bigint`);
        await queryRunner.query(`COMMENT ON COLUMN "companies"."capital" IS '實收資本額'`);
        await queryRunner.query(`ALTER TABLE "companies" ADD COLUMN IF NOT EXISTS "address" character varying`);
        await queryRunner.query(`ALTER TABLE "companies" ADD COLUMN IF NOT EXISTS "websiteUrl" character varying`);
        await queryRunner.query(`ALTER TABLE "companies" ADD COLUMN IF NOT EXISTS "reviewCount" integer NOT NULL DEFAULT '0'`);

        // --- 2. Users 表格修復 ---
        await queryRunner.query(`ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "googleId" character varying`);
        await queryRunner.query(`ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "companyName" character varying`);
        await queryRunner.query(`ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "resetPasswordToken" character varying`);
        await queryRunner.query(`ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "resetPasswordExpires" TIMESTAMP`);
        await queryRunner.query(`ALTER TABLE "users" ALTER COLUMN "password" DROP NOT NULL`);
        await queryRunner.query(`ALTER TABLE "users" ALTER COLUMN "t_coins" SET DEFAULT '30'`);

        // --- 3. Posts 表格修復 ---
        await queryRunner.query(`ALTER TABLE "posts" DROP COLUMN IF EXISTS "moodRating"`);
        await queryRunner.query(`ALTER TABLE "posts" ADD COLUMN IF NOT EXISTS "moodRating" double precision`);
        await queryRunner.query(`ALTER TABLE "posts" ADD COLUMN IF NOT EXISTS "city" character varying`);
        await queryRunner.query(`ALTER TABLE "posts" ADD COLUMN IF NOT EXISTS "department" character varying`);
        await queryRunner.query(`ALTER TABLE "posts" ADD COLUMN IF NOT EXISTS "bonusAmount" double precision DEFAULT '0'`);
        
        // 安全建立 ENUM 型別
        await queryRunner.query(`DO $$ BEGIN
            IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'posts_bonusunit_enum') THEN
                CREATE TYPE "public"."posts_bonusunit_enum" AS ENUM('MONTHLY', 'ANNUAL');
            END IF;
        END $$;`);
        
        await queryRunner.query(`ALTER TABLE "posts" ADD COLUMN IF NOT EXISTS "bonusUnit" "public"."posts_bonusunit_enum"`);
        await queryRunner.query(`ALTER TABLE "posts" ADD COLUMN IF NOT EXISTS "yearEndBonusAmount" double precision DEFAULT '0'`);
        
        await queryRunner.query(`DO $$ BEGIN
            IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'posts_yearendbonusunit_enum') THEN
                CREATE TYPE "public"."posts_yearendbonusunit_enum" AS ENUM('MONTHLY', 'ANNUAL');
            END IF;
        END $$;`);

        await queryRunner.query(`ALTER TABLE "posts" ADD COLUMN IF NOT EXISTS "yearEndBonusUnit" "public"."posts_yearendbonusunit_enum"`);
        await queryRunner.query(`ALTER TABLE "posts" ADD COLUMN IF NOT EXISTS "calculatedAnnualSalary" integer DEFAULT '0'`);
        await queryRunner.query(`ALTER TABLE "posts" ADD COLUMN IF NOT EXISTS "calculatedAverageMonthlySalary" integer DEFAULT '0'`);
        await queryRunner.query(`ALTER TABLE "posts" ADD COLUMN IF NOT EXISTS "salaryStructure" text`);
        await queryRunner.query(`ALTER TABLE "posts" ADD COLUMN IF NOT EXISTS "futureDevelopmentRating" double precision DEFAULT '3'`);
        await queryRunner.query(`ALTER TABLE "posts" ADD COLUMN IF NOT EXISTS "interviewContentRating" double precision`);
        await queryRunner.query(`ALTER TABLE "posts" ADD COLUMN IF NOT EXISTS "replyEfficiencyRating" double precision`);
        await queryRunner.query(`ALTER TABLE "posts" ADD COLUMN IF NOT EXISTS "workloadRating" double precision`);
        await queryRunner.query(`ALTER TABLE "posts" ADD COLUMN IF NOT EXISTS "teamAtmosphereRating" double precision`);
        await queryRunner.query(`ALTER TABLE "posts" ADD COLUMN IF NOT EXISTS "managerStyleRating" double precision`);
        await queryRunner.query(`ALTER TABLE "posts" ADD COLUMN IF NOT EXISTS "jobTitle" character varying`);
        await queryRunner.query(`ALTER TABLE "posts" ADD COLUMN IF NOT EXISTS "interviewDate" character varying`);
        await queryRunner.query(`ALTER TABLE "posts" ADD COLUMN IF NOT EXISTS "startDate" character varying`);
        await queryRunner.query(`ALTER TABLE "posts" ADD COLUMN IF NOT EXISTS "departmentSize" character varying`);
        await queryRunner.query(`ALTER TABLE "posts" ADD COLUMN IF NOT EXISTS "totalWorkYears" double precision DEFAULT '0'`);
        await queryRunner.query(`ALTER TABLE "posts" ALTER COLUMN "environmentRating" SET DEFAULT '3'`);

        // 處理 interviewStatus
        await queryRunner.query(`ALTER TABLE "posts" DROP COLUMN IF EXISTS "interviewStatus"`);
        await queryRunner.query(`ALTER TABLE "posts" ADD COLUMN IF NOT EXISTS "interviewStatus" character varying`);
        
        // 處理 workYearsAtCompany
        await queryRunner.query(`ALTER TABLE "posts" DROP COLUMN IF EXISTS "workYearsAtCompany"`);
        await queryRunner.query(`ALTER TABLE "posts" ADD COLUMN IF NOT EXISTS "workYearsAtCompany" double precision DEFAULT '0'`);

        // --- 4. 建立索引 ---
        await queryRunner.query(`CREATE INDEX IF NOT EXISTS "IDX_ba4ba64364238bb308439399cc" ON "companies" ("stockCode")`);
        await queryRunner.query(`CREATE INDEX IF NOT EXISTS "IDX_5d618bf519adc88b3eccfa819a" ON "companies" ("industry")`);
        await queryRunner.query(`CREATE INDEX IF NOT EXISTS "IDX_fe4cd1204a0f2cb1e9322ef42d" ON "companies" ("capital")`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        // Down 保持簡潔即可
        await queryRunner.query(`DROP INDEX IF EXISTS "public"."IDX_fe4cd1204a0f2cb1e9322ef42d"`);
        await queryRunner.query(`DROP INDEX IF EXISTS "public"."IDX_5d618bf519adc88b3eccfa819a"`);
        await queryRunner.query(`DROP INDEX IF EXISTS "public"."IDX_ba4ba64364238bb308439399cc"`);
    }
}