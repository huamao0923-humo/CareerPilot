import type { MigrationInterface, QueryRunner } from 'typeorm';

export class Baseline1798156800000 implements MigrationInterface {
  name = 'Baseline1798156800000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            CREATE TABLE "users" (
                "id" SERIAL NOT NULL,
                "email" character varying(254) NOT NULL,
                "password" character varying(60) NOT NULL,
                "nickname" character varying(20) NOT NULL,
                "role" character varying(20) NOT NULL DEFAULT 'USER',
                "accessUntil" TIMESTAMP WITH TIME ZONE,
                "tokenVersion" integer NOT NULL DEFAULT '0',
                "submissionCount" integer NOT NULL DEFAULT '0',
                "resetTokenHash" character(64),
                "resetTokenExpiresAt" TIMESTAMP WITH TIME ZONE,
                "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                CONSTRAINT "UQ_97672ac88f789774dd47f7c8be3" UNIQUE ("email"),
                CONSTRAINT "UQ_484ed3ea852138b5fe75b52a4a1" UNIQUE ("resetTokenHash"),
                CONSTRAINT "CHK_users_role" CHECK ("role" IN ('USER', 'MODERATOR')),
                CONSTRAINT "CHK_users_email_lowercase" CHECK ("email" = lower("email")),
                CONSTRAINT "PK_a3ffb1c0c8416b9fc6f907b7433" PRIMARY KEY ("id")
            )
        `);
    await queryRunner.query(`
            CREATE TABLE "companies" (
                "id" SERIAL NOT NULL,
                "name" character varying(200) NOT NULL,
                "shortName" character varying(100),
                "taxId" character(8),
                "stockCode" character varying(10),
                "market" character varying(10),
                "industry" character varying(50),
                "capital" bigint,
                "address" character varying(300),
                "websiteUrl" character varying(300),
                "status" character varying(10) NOT NULL DEFAULT 'PENDING',
                "createdByUserId" integer,
                "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                CONSTRAINT "UQ_80b0c13a459e3185848ce63365f" UNIQUE ("taxId"),
                CONSTRAINT "UQ_ba4ba64364238bb308439399ccd" UNIQUE ("stockCode"),
                CONSTRAINT "CHK_companies_capital" CHECK ("capital" >= 0),
                CONSTRAINT "CHK_companies_status" CHECK ("status" IN ('ACTIVE', 'PENDING')),
                CONSTRAINT "CHK_companies_market" CHECK ("market" IN ('TWSE', 'TPEX')),
                CONSTRAINT "PK_d4bc3e82a314fa9e29f652c2c22" PRIMARY KEY ("id")
            )
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_3dacbb3eb4f095e29372ff8e13" ON "companies" ("name")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_f96b8193812ea5baeff926b848" ON "companies" ("createdByUserId")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_07139bd26ac42c3cf242f3c9c9" ON "companies" ("status", "industry")
        `);
    await queryRunner.query(`
            CREATE TABLE "official_salaries" (
                "id" SERIAL NOT NULL,
                "companyId" integer NOT NULL,
                "year" smallint NOT NULL,
                "averageAnnual" integer,
                "medianAnnual" integer,
                "medianChangePct" double precision,
                CONSTRAINT "UQ_30ee943506ffee13dfcf5d7daee" UNIQUE ("companyId", "year"),
                CONSTRAINT "CHK_official_salaries_amounts" CHECK (
                    "averageAnnual" > 0
                    AND "medianAnnual" > 0
                ),
                CONSTRAINT "CHK_official_salaries_year" CHECK (
                    "year" BETWEEN 2000 AND 2100
                ),
                CONSTRAINT "PK_c02c966cea6c91eab48ea235474" PRIMARY KEY ("id")
            )
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_c33aac47e61b8ff032e9065670" ON "official_salaries" ("year", "medianAnnual")
        `);
    await queryRunner.query(`
            CREATE TABLE "job_roles" (
                "id" SERIAL NOT NULL,
                "slug" character varying(60) NOT NULL,
                "name" character varying(50) NOT NULL,
                "category" character varying(30) NOT NULL,
                "aliases" text array NOT NULL DEFAULT '{}',
                "occupationName" character varying(100),
                CONSTRAINT "UQ_5b9deb950652b2b2c8e43be2e8e" UNIQUE ("slug"),
                CONSTRAINT "UQ_6061350c574df5ec0ec52852c8e" UNIQUE ("name"),
                CONSTRAINT "PK_2010ead772199469bfe54ea513b" PRIMARY KEY ("id")
            )
        `);
    await queryRunner.query(`
            CREATE TABLE "interview_reports" (
                "id" SERIAL NOT NULL,
                "publicId" uuid NOT NULL DEFAULT gen_random_uuid(),
                "submissionId" integer NOT NULL,
                "interviewMonth" character(7) NOT NULL,
                "result" character varying(20) NOT NULL,
                "difficulty" smallint NOT NULL,
                "rounds" smallint,
                "process" text NOT NULL,
                "questions" text array NOT NULL DEFAULT '{}',
                "advice" text,
                CONSTRAINT "UQ_abb20cbed773c25fc189c8689a8" UNIQUE ("publicId"),
                CONSTRAINT "REL_08f7821713e0f710c8a482b569" UNIQUE ("submissionId"),
                CONSTRAINT "CHK_interview_reports_advice" CHECK (char_length("advice") <= 1000),
                CONSTRAINT "CHK_interview_reports_questions" CHECK (cardinality("questions") <= 10),
                CONSTRAINT "CHK_interview_reports_process" CHECK (
                    char_length("process") BETWEEN 50 AND 5000
                ),
                CONSTRAINT "CHK_interview_reports_rounds" CHECK (
                    "rounds" BETWEEN 1 AND 20
                ),
                CONSTRAINT "CHK_interview_reports_difficulty" CHECK (
                    "difficulty" BETWEEN 1 AND 5
                ),
                CONSTRAINT "CHK_interview_reports_result" CHECK (
                    "result" IN ('OFFER', 'REJECTED', 'WAITING', 'DECLINED')
                ),
                CONSTRAINT "CHK_interview_reports_month" CHECK ("interviewMonth" ~ '^[0-9]{4}-(0[1-9]|1[0-2])$'),
                CONSTRAINT "PK_1bf2bcbd0e5cb5008c0f6735150" PRIMARY KEY ("id")
            )
        `);
    await queryRunner.query(`
            CREATE TABLE "salary_reports" (
                "id" SERIAL NOT NULL,
                "publicId" uuid NOT NULL DEFAULT gen_random_uuid(),
                "submissionId" integer NOT NULL,
                "kind" character varying(20) NOT NULL,
                "year" smallint NOT NULL,
                "baseMonthly" integer NOT NULL,
                "guaranteedBonusMonths" numeric(3, 1) NOT NULL,
                "holidayBonusAnnual" integer NOT NULL,
                "variableBonusAnnual" integer NOT NULL,
                "stockAnnual" integer NOT NULL,
                "yearsExperience" smallint NOT NULL,
                "overtime" character varying(20),
                "guaranteedAnnual" integer NOT NULL,
                "totalAnnual" integer NOT NULL,
                "visibleFrom" TIMESTAMP WITH TIME ZONE,
                CONSTRAINT "UQ_8d01b467dc750545433d92515a0" UNIQUE ("publicId"),
                CONSTRAINT "REL_ac5740db45096e762a5b4aa8a7" UNIQUE ("submissionId"),
                CONSTRAINT "CHK_salary_reports_total" CHECK (
                    "totalAnnual" = "guaranteedAnnual" + "holidayBonusAnnual" + "variableBonusAnnual" + "stockAnnual"
                ),
                CONSTRAINT "CHK_salary_reports_experience" CHECK (
                    "yearsExperience" BETWEEN 0 AND 60
                ),
                CONSTRAINT "CHK_salary_reports_annual_amounts" CHECK (
                    "holidayBonusAnnual" BETWEEN 0 AND 50000000
                    AND "variableBonusAnnual" BETWEEN 0 AND 50000000
                    AND "stockAnnual" BETWEEN 0 AND 50000000
                ),
                CONSTRAINT "CHK_salary_reports_base" CHECK (
                    "baseMonthly" BETWEEN 10000 AND 2000000
                    AND "guaranteedBonusMonths" BETWEEN 0 AND 24
                ),
                CONSTRAINT "CHK_salary_reports_year" CHECK (
                    "year" BETWEEN 2000 AND 2100
                ),
                CONSTRAINT "CHK_salary_reports_overtime" CHECK (
                    "overtime" IN ('NONE', 'SOMETIMES', 'OFTEN', 'DAILY')
                ),
                CONSTRAINT "CHK_salary_reports_kind" CHECK ("kind" IN ('CURRENT', 'OFFER')),
                CONSTRAINT "PK_8166b75856895f62e30db316c8a" PRIMARY KEY ("id")
            )
        `);
    await queryRunner.query(`
            CREATE TABLE "submissions" (
                "id" SERIAL NOT NULL,
                "publicId" uuid NOT NULL DEFAULT gen_random_uuid(),
                "userId" integer NOT NULL,
                "companyId" integer NOT NULL,
                "roleId" integer NOT NULL,
                "jobTitle" character varying(50) NOT NULL,
                "city" character varying(20),
                "status" character varying(20) NOT NULL DEFAULT 'PENDING',
                "disputed" boolean NOT NULL DEFAULT false,
                "confirmationRequestedAt" TIMESTAMP WITH TIME ZONE,
                "authorConfirmedAt" TIMESTAMP WITH TIME ZONE,
                "accessGrantedAt" TIMESTAMP WITH TIME ZONE,
                "moderationNote" character varying(500),
                "publishedAt" TIMESTAMP WITH TIME ZONE,
                "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                CONSTRAINT "UQ_2206fa30b2e6b6d0864ca08dc9d" UNIQUE ("publicId"),
                CONSTRAINT "CHK_submissions_published_at" CHECK (
                    "status" <> 'PUBLISHED'
                    OR "publishedAt" IS NOT NULL
                ),
                CONSTRAINT "CHK_submissions_status" CHECK (
                    "status" IN ('PENDING', 'PUBLISHED', 'REJECTED', 'HIDDEN')
                ),
                CONSTRAINT "PK_10b3be95b8b2fb1e482e07d706b" PRIMARY KEY ("id")
            )
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_eae888413ab8fc63cc48759d46" ON "submissions" ("userId")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_14b58f00fd640230fce62fe31a" ON "submissions" ("status", "publishedAt")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_f69db9aead736a9d61502c6906" ON "submissions" ("status", "createdAt")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_0ae1e62f4f1062dd4b63feabd6" ON "submissions" ("roleId", "status")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_9d49a55e21fae7a847dd7d2dbd" ON "submissions" ("companyId", "status")
        `);
    await queryRunner.query(`
            CREATE TABLE "content_reports" (
                "id" SERIAL NOT NULL,
                "targetType" character varying(20) NOT NULL,
                "submissionId" integer NOT NULL,
                "reason" character varying(20) NOT NULL,
                "detail" text NOT NULL,
                "contactEmail" character varying(254),
                "status" character varying(20) NOT NULL DEFAULT 'OPEN',
                "resolution" character varying(500),
                "resolvedByUserId" integer,
                "resolvedAt" TIMESTAMP WITH TIME ZONE,
                "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                CONSTRAINT "CHK_content_reports_detail" CHECK (
                    char_length("detail") BETWEEN 10 AND 2000
                ),
                CONSTRAINT "CHK_content_reports_status" CHECK ("status" IN ('OPEN', 'RESOLVED')),
                CONSTRAINT "CHK_content_reports_reason" CHECK (
                    "reason" IN (
                        'FALSE_INFO',
                        'PERSONAL_DATA',
                        'DEFAMATION',
                        'SPAM',
                        'OTHER'
                    )
                ),
                CONSTRAINT "CHK_content_reports_target_type" CHECK ("targetType" IN ('INTERVIEW', 'SALARY')),
                CONSTRAINT "PK_6c59a68146cdde8de564ee649c1" PRIMARY KEY ("id")
            )
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_14501b541bf17161a76becc536" ON "content_reports" ("submissionId", "status")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_d2f62a937f1db083bbc313fa26" ON "content_reports" ("status", "createdAt")
        `);
    await queryRunner.query(`
            CREATE TABLE "moderation_logs" (
                "id" SERIAL NOT NULL,
                "submissionId" integer,
                "moderatorId" integer,
                "action" character varying(30) NOT NULL,
                "note" character varying(500),
                "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                CONSTRAINT "CHK_moderation_logs_action" CHECK (
                    "action" IN (
                        'APPROVE',
                        'REJECT',
                        'HIDE',
                        'RESTORE',
                        'MARK_DISPUTED',
                        'CLEAR_DISPUTED',
                        'REQUEST_CONFIRMATION',
                        'RESOLVE_REPORT'
                    )
                ),
                CONSTRAINT "PK_8a59673495b0630d64f8276fbbe" PRIMARY KEY ("id")
            )
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_0a8372c8aa78f7f1de436543ca" ON "moderation_logs" ("submissionId")
        `);
    await queryRunner.query(`
            CREATE TABLE "occupation_wages" (
                "id" SERIAL NOT NULL,
                "year" smallint NOT NULL,
                "industryCode" character(10) NOT NULL,
                "industry" character varying(50) NOT NULL,
                "occupation" character varying(100) NOT NULL,
                "employees" integer,
                "monthlyRegular" integer NOT NULL,
                "annual" integer,
                CONSTRAINT "UQ_8f40bd3c9329e313cf4ea4823e2" UNIQUE ("year", "industryCode", "occupation"),
                CONSTRAINT "CHK_occupation_wages_amounts" CHECK (
                    "employees" >= 0
                    AND "monthlyRegular" > 0
                    AND "annual" > 0
                ),
                CONSTRAINT "CHK_occupation_wages_year" CHECK (
                    "year" BETWEEN 2000 AND 2100
                ),
                CONSTRAINT "PK_e4d68b227bd0cc2f3c1320c2753" PRIMARY KEY ("id")
            )
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_4ebfe3aeb5b89776d5615a60ba" ON "occupation_wages" ("occupation", "year")
        `);
    await queryRunner.query(`
            ALTER TABLE "companies"
            ADD CONSTRAINT "FK_f96b8193812ea5baeff926b8480" FOREIGN KEY ("createdByUserId") REFERENCES "users"("id") ON DELETE
            SET NULL ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "official_salaries"
            ADD CONSTRAINT "FK_e135057db51fe6ca67c26905734" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "interview_reports"
            ADD CONSTRAINT "FK_08f7821713e0f710c8a482b5691" FOREIGN KEY ("submissionId") REFERENCES "submissions"("id") ON DELETE CASCADE ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "salary_reports"
            ADD CONSTRAINT "FK_ac5740db45096e762a5b4aa8a71" FOREIGN KEY ("submissionId") REFERENCES "submissions"("id") ON DELETE CASCADE ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "submissions"
            ADD CONSTRAINT "FK_eae888413ab8fc63cc48759d46a" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "submissions"
            ADD CONSTRAINT "FK_6f1aba78c39e46ec7e3ecbd3d4b" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE RESTRICT ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "submissions"
            ADD CONSTRAINT "FK_1c09f92fd9a61faffa32d0f4095" FOREIGN KEY ("roleId") REFERENCES "job_roles"("id") ON DELETE RESTRICT ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "content_reports"
            ADD CONSTRAINT "FK_27d89e42104f4214017aca2f242" FOREIGN KEY ("submissionId") REFERENCES "submissions"("id") ON DELETE CASCADE ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "content_reports"
            ADD CONSTRAINT "FK_40233f4eb39d9fd83d8639f1d46" FOREIGN KEY ("resolvedByUserId") REFERENCES "users"("id") ON DELETE
            SET NULL ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "moderation_logs"
            ADD CONSTRAINT "FK_0a8372c8aa78f7f1de436543ca0" FOREIGN KEY ("submissionId") REFERENCES "submissions"("id") ON DELETE
            SET NULL ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "moderation_logs"
            ADD CONSTRAINT "FK_d1d4c09ff28eb168fa6811e22b8" FOREIGN KEY ("moderatorId") REFERENCES "users"("id") ON DELETE
            SET NULL ON UPDATE NO ACTION
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "moderation_logs" DROP CONSTRAINT "FK_d1d4c09ff28eb168fa6811e22b8"
        `);
    await queryRunner.query(`
            ALTER TABLE "moderation_logs" DROP CONSTRAINT "FK_0a8372c8aa78f7f1de436543ca0"
        `);
    await queryRunner.query(`
            ALTER TABLE "content_reports" DROP CONSTRAINT "FK_40233f4eb39d9fd83d8639f1d46"
        `);
    await queryRunner.query(`
            ALTER TABLE "content_reports" DROP CONSTRAINT "FK_27d89e42104f4214017aca2f242"
        `);
    await queryRunner.query(`
            ALTER TABLE "submissions" DROP CONSTRAINT "FK_1c09f92fd9a61faffa32d0f4095"
        `);
    await queryRunner.query(`
            ALTER TABLE "submissions" DROP CONSTRAINT "FK_6f1aba78c39e46ec7e3ecbd3d4b"
        `);
    await queryRunner.query(`
            ALTER TABLE "submissions" DROP CONSTRAINT "FK_eae888413ab8fc63cc48759d46a"
        `);
    await queryRunner.query(`
            ALTER TABLE "salary_reports" DROP CONSTRAINT "FK_ac5740db45096e762a5b4aa8a71"
        `);
    await queryRunner.query(`
            ALTER TABLE "interview_reports" DROP CONSTRAINT "FK_08f7821713e0f710c8a482b5691"
        `);
    await queryRunner.query(`
            ALTER TABLE "official_salaries" DROP CONSTRAINT "FK_e135057db51fe6ca67c26905734"
        `);
    await queryRunner.query(`
            ALTER TABLE "companies" DROP CONSTRAINT "FK_f96b8193812ea5baeff926b8480"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_4ebfe3aeb5b89776d5615a60ba"
        `);
    await queryRunner.query(`
            DROP TABLE "occupation_wages"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_0a8372c8aa78f7f1de436543ca"
        `);
    await queryRunner.query(`
            DROP TABLE "moderation_logs"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_d2f62a937f1db083bbc313fa26"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_14501b541bf17161a76becc536"
        `);
    await queryRunner.query(`
            DROP TABLE "content_reports"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_9d49a55e21fae7a847dd7d2dbd"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_0ae1e62f4f1062dd4b63feabd6"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_f69db9aead736a9d61502c6906"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_14b58f00fd640230fce62fe31a"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_eae888413ab8fc63cc48759d46"
        `);
    await queryRunner.query(`
            DROP TABLE "submissions"
        `);
    await queryRunner.query(`
            DROP TABLE "salary_reports"
        `);
    await queryRunner.query(`
            DROP TABLE "interview_reports"
        `);
    await queryRunner.query(`
            DROP TABLE "job_roles"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_c33aac47e61b8ff032e9065670"
        `);
    await queryRunner.query(`
            DROP TABLE "official_salaries"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_07139bd26ac42c3cf242f3c9c9"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_f96b8193812ea5baeff926b848"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_3dacbb3eb4f095e29372ff8e13"
        `);
    await queryRunner.query(`
            DROP TABLE "companies"
        `);
    await queryRunner.query(`
            DROP TABLE "users"
        `);
  }
}
