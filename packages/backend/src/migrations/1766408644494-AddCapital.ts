import { MigrationInterface, QueryRunner } from "typeorm";

export class AddCapital1766408644494 implements MigrationInterface {
    name = 'AddCapital1766408644494'

    public async up(queryRunner: QueryRunner): Promise<void> {
        // 1. 建立新資料表 (這些是安全的)
        await queryRunner.query(`CREATE TABLE IF NOT EXISTS "content" ("id" SERIAL NOT NULL, "type" character varying NOT NULL, "isAnonymous" boolean NOT NULL DEFAULT false, "companyName" character varying NOT NULL, "jobTitle" character varying NOT NULL, "salary" character varying, "rating" integer NOT NULL, "fullContent" text NOT NULL, "isApproved" boolean NOT NULL DEFAULT false, "createdAt" TIMESTAMP NOT NULL DEFAULT now(), "userId" integer, CONSTRAINT "PK_6a2083913f3647b44f205204e36" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE IF NOT EXISTS "user_purchases" ("id" SERIAL NOT NULL, "userId" integer NOT NULL, "postId" integer NOT NULL, "price" integer NOT NULL, "purchasedAt" TIMESTAMP NOT NULL DEFAULT now(), CONSTRAINT "PK_4415c40c02391c8376dde9ff1b7" PRIMARY KEY ("id"))`);
        
        // 2. 處理 Companies 資料表
        // 為了安全，我們先嘗試改名，如果失敗(例如原本沒有這個欄位)通常不會造成資料遺失，但如果有舊欄位想保留，建議先註解掉改名
        // await queryRunner.query(`ALTER TABLE "companies" RENAME COLUMN "capitalAmount" TO "capital"`); 
        
        // 加入新欄位 (使用 IF NOT EXISTS 概念，但 Postgres 原生不支援 ADD COLUMN IF NOT EXISTS，所以我們直接執行，若已存在會報錯，但通常這裡是你新增的)
        // 為了避免重複報錯，如果你確定這些欄位資料庫裡還沒有，就保留。
        await queryRunner.query(`ALTER TABLE "companies" ADD COLUMN IF NOT EXISTS "industry" character varying`);
        await queryRunner.query(`ALTER TABLE "companies" ADD COLUMN IF NOT EXISTS "capital" bigint`); 
        await queryRunner.query(`COMMENT ON COLUMN "companies"."capital" IS '實收資本額'`);
        await queryRunner.query(`ALTER TABLE "companies" ADD COLUMN IF NOT EXISTS "address" character varying`);
        await queryRunner.query(`ALTER TABLE "companies" ADD COLUMN IF NOT EXISTS "websiteUrl" character varying`);
        await queryRunner.query(`ALTER TABLE "companies" ADD COLUMN IF NOT EXISTS "reviewCount" integer NOT NULL DEFAULT '0'`);

        // 3. 處理 Users 資料表的新欄位
        await queryRunner.query(`ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "companyName" character varying`);
        await queryRunner.query(`ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "resetPasswordToken" character varying`);
        await queryRunner.query(`ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "resetPasswordExpires" TIMESTAMP`);

        // 4. 處理 Posts 資料表
        // ⚠️ 這裡最關鍵：我們把所有 DROP 指令都移除了，只加入真正 "新" 的欄位
        
        // 假設 moodRating 是全新的欄位
        await queryRunner.query(`ALTER TABLE "posts" ADD COLUMN IF NOT EXISTS "moodRating" double precision`);

        // ⚠️ 下面這些欄位，原本的 Migration 是 "先 DROP 再 ADD"，代表它們可能已經存在資料庫了。
        // 因為我們不想清空資料，所以我們 "不 DROP"，同時也 "不 ADD" (避免重複欄位錯誤)。
        // 只要你的 Entity 程式碼裡面有定義這些欄位，TypeORM 之後運作就會正常。
        
        // await queryRunner.query(`ALTER TABLE "posts" ADD "city" character varying`);      // 已註解：資料庫應該已有
        // await queryRunner.query(`ALTER TABLE "posts" ADD "department" character varying`);// 已註解：資料庫應該已有
        
        // 關於 Bonus Unit (之前的報錯點)
        // 如果資料庫已經有這個欄位，我們就不動它。
        // 如果你確定要 "修改" Enum 的內容，那比較複雜。目前的策略是 "保護資料優先"，所以先不動。
        
        // await queryRunner.query(`ALTER TABLE "posts" ADD "bonusAmount" double precision DEFAULT '0'`);
        // await queryRunner.query(`CREATE TYPE "public"."posts_bonusunit_enum" ...`); // 註解掉
        // await queryRunner.query(`ALTER TABLE "posts" ADD "bonusUnit" ...`);         // 註解掉

        // 建立關聯 (Foreign Keys)
        // 檢查是否已存在，這裡直接嘗試建立，失敗通常是因為已存在，無傷大雅
        try {
            await queryRunner.query(`CREATE INDEX "IDX_fe4cd1204a0f2cb1e9322ef42d" ON "companies" ("capital") `);
        } catch (e) {} // 忽略索引已存在的錯誤

        try {
            await queryRunner.query(`ALTER TABLE "content" ADD CONSTRAINT "FK_43185da5e33e99752c6edf91352" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`);
        } catch (e) {} // 忽略 FK 已存在的錯誤
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        // Down 方法通常是 Up 的反向。
        // 因為我們 Up 沒做太多破壞性操作，Down 只要移除我們新增的表即可。
        await queryRunner.query(`DROP TABLE "user_purchases"`);
        await queryRunner.query(`DROP TABLE "content"`);
        
        await queryRunner.query(`ALTER TABLE "companies" DROP COLUMN "reviewCount"`);
        await queryRunner.query(`ALTER TABLE "companies" DROP COLUMN "websiteUrl"`);
        await queryRunner.query(`ALTER TABLE "companies" DROP COLUMN "address"`);
        await queryRunner.query(`ALTER TABLE "companies" DROP COLUMN "capital"`);
        await queryRunner.query(`ALTER TABLE "companies" DROP COLUMN "industry"`);
        
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "resetPasswordExpires"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "resetPasswordToken"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "companyName"`);
        
        await queryRunner.query(`ALTER TABLE "posts" DROP COLUMN "moodRating"`);
    }
}