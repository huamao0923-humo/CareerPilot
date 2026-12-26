import type { MigrationInterface, QueryRunner } from 'typeorm';

export class Exchange1798416000000 implements MigrationInterface {
  name = 'Exchange1798416000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            CREATE TABLE "qa_posts" (
                "id" SERIAL NOT NULL,
                "publicId" uuid NOT NULL DEFAULT gen_random_uuid(),
                "userId" integer NOT NULL,
                "roleId" integer NOT NULL,
                "kind" character varying(20) NOT NULL,
                "parentId" integer,
                "practiceQuestion" text,
                "body" text NOT NULL,
                "workedInRole" boolean NOT NULL DEFAULT false,
                "yearsBand" character varying(10),
                "status" character varying(20) NOT NULL DEFAULT 'PENDING',
                "moderationNote" character varying(500),
                "publishedAt" TIMESTAMP WITH TIME ZONE,
                "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                CONSTRAINT "UQ_7a780aa6a289905bdd46037e824" UNIQUE ("publicId"),
                CONSTRAINT "CHK_qa_posts_published_at" CHECK (
                    "status" <> 'PUBLISHED'
                    OR "publishedAt" IS NOT NULL
                ),
                CONSTRAINT "CHK_qa_posts_worked_in_role" CHECK (
                    "workedInRole"
                    OR "yearsBand" IS NULL
                ),
                CONSTRAINT "CHK_qa_posts_body" CHECK (
                    CASE
                        "kind"
                        WHEN 'ANSWER' THEN char_length("body") BETWEEN 10 AND 300
                        ELSE char_length("body") BETWEEN 5 AND 100
                    END
                ),
                CONSTRAINT "CHK_qa_posts_target" CHECK (
                    num_nonnulls("parentId", "practiceQuestion") = CASE
                        "kind"
                        WHEN 'ANSWER' THEN 1
                        ELSE 0
                    END
                ),
                CONSTRAINT "CHK_qa_posts_years_band" CHECK (
                    "yearsBand" IN ('0-1', '1-3', '3-5', '5-10', '10+')
                ),
                CONSTRAINT "CHK_qa_posts_status" CHECK (
                    "status" IN ('PENDING', 'PUBLISHED', 'REJECTED', 'HIDDEN')
                ),
                CONSTRAINT "CHK_qa_posts_kind" CHECK ("kind" IN ('QUESTION', 'ANSWER')),
                CONSTRAINT "PK_f6d85507f3146c442b4f6f9ccf6" PRIMARY KEY ("id")
            )
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_5a30f348f768d79f94ba2dfc3c" ON "qa_posts" ("userId")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_3d711f58347ddf4dfcd6a3b322" ON "qa_posts" ("parentId")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_c58ed5c22977eecd4473992e9c" ON "qa_posts" ("kind", "createdAt")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_1d5f643a23b9e0116b0d97733c" ON "qa_posts" ("roleId", "kind", "status")
        `);
    await queryRunner.query(`
            CREATE TABLE "progress_reports" (
                "id" SERIAL NOT NULL,
                "userId" integer NOT NULL,
                "companyId" integer NOT NULL,
                "roleId" integer NOT NULL,
                "stage" character varying(20) NOT NULL,
                "outcome" character varying(20) NOT NULL,
                "month" character(7) NOT NULL,
                "waitingSince" date,
                "waitBand" character varying(20),
                "salaryTiming" character varying(20),
                "shareInStats" boolean NOT NULL DEFAULT false,
                "reviewStatus" character varying(20) NOT NULL DEFAULT 'PENDING',
                "version" integer NOT NULL DEFAULT '1',
                "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                CONSTRAINT "CHK_progress_reports_review_status" CHECK (
                    "reviewStatus" IN ('PENDING', 'INCLUDED', 'EXCLUDED')
                ),
                CONSTRAINT "CHK_progress_reports_salary_timing" CHECK (
                    "salaryTiming" IN (
                        'JOB_POST',
                        'BEFORE_INTERVIEW',
                        'DURING_INTERVIEW',
                        'WITH_OFFER',
                        'NOT_YET'
                    )
                ),
                CONSTRAINT "CHK_progress_reports_wait_band_required" CHECK (
                    ("outcome" IN ('ADVANCED', 'OFFER', 'REJECTED')) = ("waitBand" IS NOT NULL)
                ),
                CONSTRAINT "CHK_progress_reports_wait_band" CHECK ("waitBand" IN ('D7', 'D14', 'D30', 'OVER_30')),
                CONSTRAINT "CHK_progress_reports_waiting_since" CHECK (
                    ("outcome" = 'WAITING') = ("waitingSince" IS NOT NULL)
                ),
                CONSTRAINT "CHK_progress_reports_month" CHECK ("month" ~ '^[0-9]{4}-(0[1-9]|1[0-2])$'),
                CONSTRAINT "CHK_progress_reports_outcome" CHECK (
                    "outcome" IN (
                        'WAITING',
                        'ADVANCED',
                        'OFFER',
                        'REJECTED',
                        'NO_REPLY',
                        'WITHDRAWN'
                    )
                ),
                CONSTRAINT "CHK_progress_reports_stage" CHECK (
                    "stage" IN (
                        'APPLIED',
                        'TEST',
                        'FIRST_INTERVIEW',
                        'LATER_INTERVIEW'
                    )
                ),
                CONSTRAINT "PK_175179020a43d5ec75ab1d6a04f" PRIMARY KEY ("id")
            )
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_e9d415c14355b9be8bd52e351e" ON "progress_reports" ("userId")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_dc61aea8242765e7e6392f6f84" ON "progress_reports" ("companyId", "reviewStatus")
        `);
    await queryRunner.query(`
            ALTER TABLE "users"
            ADD "emailVerifiedAt" TIMESTAMP WITH TIME ZONE
        `);
    await queryRunner.query(`
            ALTER TABLE "users"
            ADD "verifyTokenHash" character(64)
        `);
    await queryRunner.query(`
            ALTER TABLE "users"
            ADD CONSTRAINT "UQ_ab8ac48a447e6d98ab720b43db6" UNIQUE ("verifyTokenHash")
        `);
    await queryRunner.query(`
            ALTER TABLE "users"
            ADD "verifyTokenExpiresAt" TIMESTAMP WITH TIME ZONE
        `);
    await queryRunner.query(`
            ALTER TABLE "users"
            ADD "qaPostCount" integer NOT NULL DEFAULT '0'
        `);
    await queryRunner.query(`
            ALTER TABLE "content_reports"
            ADD "qaPostId" integer
        `);
    await queryRunner.query(`
            ALTER TABLE "moderation_logs"
            ADD "progressReportId" integer
        `);
    await queryRunner.query(`
            ALTER TABLE "moderation_logs"
            ADD "qaPostId" integer
        `);
    await queryRunner.query(`
            ALTER TABLE "content_reports"
            ALTER COLUMN "submissionId" DROP NOT NULL
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_f343fb655bade86458b6eec598" ON "content_reports" ("qaPostId", "status")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_645a53f62d78633bdff735d018" ON "moderation_logs" ("progressReportId")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_47876495cc1776a1e494516f9e" ON "moderation_logs" ("qaPostId")
        `);
    await queryRunner.query(`
            ALTER TABLE "content_reports"
            ADD CONSTRAINT "CHK_content_reports_target" CHECK (num_nonnulls("submissionId", "qaPostId") = 1)
        `);
    await queryRunner.query(`
            ALTER TABLE "qa_posts"
            ADD CONSTRAINT "FK_5a30f348f768d79f94ba2dfc3c6" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "qa_posts"
            ADD CONSTRAINT "FK_695f2b0475a064836516d763314" FOREIGN KEY ("roleId") REFERENCES "job_roles"("id") ON DELETE RESTRICT ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "qa_posts"
            ADD CONSTRAINT "FK_3d711f58347ddf4dfcd6a3b3220" FOREIGN KEY ("parentId") REFERENCES "qa_posts"("id") ON DELETE CASCADE ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "content_reports"
            ADD CONSTRAINT "FK_8724854efcd42a9cb67fba4672d" FOREIGN KEY ("qaPostId") REFERENCES "qa_posts"("id") ON DELETE CASCADE ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "progress_reports"
            ADD CONSTRAINT "FK_e9d415c14355b9be8bd52e351ee" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "progress_reports"
            ADD CONSTRAINT "FK_81ef8fb96163af48dde5965ac41" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE RESTRICT ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "progress_reports"
            ADD CONSTRAINT "FK_302fab23eb588c8b12e390b840c" FOREIGN KEY ("roleId") REFERENCES "job_roles"("id") ON DELETE RESTRICT ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "moderation_logs"
            ADD CONSTRAINT "FK_645a53f62d78633bdff735d0181" FOREIGN KEY ("progressReportId") REFERENCES "progress_reports"("id") ON DELETE
            SET NULL ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "moderation_logs"
            ADD CONSTRAINT "FK_47876495cc1776a1e494516f9e1" FOREIGN KEY ("qaPostId") REFERENCES "qa_posts"("id") ON DELETE
            SET NULL ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "content_reports" DROP CONSTRAINT "CHK_content_reports_target_type"
        `);
    await queryRunner.query(`
            ALTER TABLE "content_reports"
            ADD CONSTRAINT "CHK_content_reports_target_type" CHECK (
                    "targetType" IN (
                        'INTERVIEW',
                        'SALARY',
                        'QUESTION',
                        'ANSWER'
                    )
                )
        `);
    await queryRunner.query(`
            ALTER TABLE "moderation_logs" DROP CONSTRAINT "CHK_moderation_logs_action"
        `);
    await queryRunner.query(`
            ALTER TABLE "moderation_logs"
            ADD CONSTRAINT "CHK_moderation_logs_action" CHECK (
                    "action" IN (
                        'APPROVE',
                        'REJECT',
                        'HIDE',
                        'RESTORE',
                        'MARK_DISPUTED',
                        'CLEAR_DISPUTED',
                        'REQUEST_CONFIRMATION',
                        'RESOLVE_REPORT',
                        'WITHDRAW',
                        'INCLUDE',
                        'EXCLUDE'
                    )
                )
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // 舊的結構無法記錄問答的檢舉與進度回報、問答的審核，還原時一併刪除
    await queryRunner.query(`
            DELETE FROM "content_reports"
            WHERE "qaPostId" IS NOT NULL
        `);
    await queryRunner.query(`
            DELETE FROM "moderation_logs"
            WHERE "progressReportId" IS NOT NULL
                OR "qaPostId" IS NOT NULL
                OR "action" IN ('INCLUDE', 'EXCLUDE')
        `);
    await queryRunner.query(`
            ALTER TABLE "content_reports" DROP CONSTRAINT "CHK_content_reports_target_type"
        `);
    await queryRunner.query(`
            ALTER TABLE "content_reports"
            ADD CONSTRAINT "CHK_content_reports_target_type" CHECK (
                    "targetType" IN (
                        'INTERVIEW',
                        'SALARY'
                    )
                )
        `);
    await queryRunner.query(`
            ALTER TABLE "moderation_logs" DROP CONSTRAINT "CHK_moderation_logs_action"
        `);
    await queryRunner.query(`
            ALTER TABLE "moderation_logs"
            ADD CONSTRAINT "CHK_moderation_logs_action" CHECK (
                    "action" IN (
                        'APPROVE',
                        'REJECT',
                        'HIDE',
                        'RESTORE',
                        'MARK_DISPUTED',
                        'CLEAR_DISPUTED',
                        'REQUEST_CONFIRMATION',
                        'RESOLVE_REPORT',
                        'WITHDRAW'
                    )
                )
        `);
    await queryRunner.query(`
            ALTER TABLE "moderation_logs" DROP CONSTRAINT "FK_47876495cc1776a1e494516f9e1"
        `);
    await queryRunner.query(`
            ALTER TABLE "moderation_logs" DROP CONSTRAINT "FK_645a53f62d78633bdff735d0181"
        `);
    await queryRunner.query(`
            ALTER TABLE "progress_reports" DROP CONSTRAINT "FK_302fab23eb588c8b12e390b840c"
        `);
    await queryRunner.query(`
            ALTER TABLE "progress_reports" DROP CONSTRAINT "FK_81ef8fb96163af48dde5965ac41"
        `);
    await queryRunner.query(`
            ALTER TABLE "progress_reports" DROP CONSTRAINT "FK_e9d415c14355b9be8bd52e351ee"
        `);
    await queryRunner.query(`
            ALTER TABLE "content_reports" DROP CONSTRAINT "FK_8724854efcd42a9cb67fba4672d"
        `);
    await queryRunner.query(`
            ALTER TABLE "qa_posts" DROP CONSTRAINT "FK_3d711f58347ddf4dfcd6a3b3220"
        `);
    await queryRunner.query(`
            ALTER TABLE "qa_posts" DROP CONSTRAINT "FK_695f2b0475a064836516d763314"
        `);
    await queryRunner.query(`
            ALTER TABLE "qa_posts" DROP CONSTRAINT "FK_5a30f348f768d79f94ba2dfc3c6"
        `);
    await queryRunner.query(`
            ALTER TABLE "content_reports" DROP CONSTRAINT "CHK_content_reports_target"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_47876495cc1776a1e494516f9e"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_645a53f62d78633bdff735d018"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_f343fb655bade86458b6eec598"
        `);
    await queryRunner.query(`
            ALTER TABLE "content_reports"
            ALTER COLUMN "submissionId"
            SET NOT NULL
        `);
    await queryRunner.query(`
            ALTER TABLE "moderation_logs" DROP COLUMN "qaPostId"
        `);
    await queryRunner.query(`
            ALTER TABLE "moderation_logs" DROP COLUMN "progressReportId"
        `);
    await queryRunner.query(`
            ALTER TABLE "content_reports" DROP COLUMN "qaPostId"
        `);
    await queryRunner.query(`
            ALTER TABLE "users" DROP COLUMN "qaPostCount"
        `);
    await queryRunner.query(`
            ALTER TABLE "users" DROP COLUMN "verifyTokenExpiresAt"
        `);
    await queryRunner.query(`
            ALTER TABLE "users" DROP CONSTRAINT "UQ_ab8ac48a447e6d98ab720b43db6"
        `);
    await queryRunner.query(`
            ALTER TABLE "users" DROP COLUMN "verifyTokenHash"
        `);
    await queryRunner.query(`
            ALTER TABLE "users" DROP COLUMN "emailVerifiedAt"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_dc61aea8242765e7e6392f6f84"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_e9d415c14355b9be8bd52e351e"
        `);
    await queryRunner.query(`
            DROP TABLE "progress_reports"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_1d5f643a23b9e0116b0d97733c"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_c58ed5c22977eecd4473992e9c"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_3d711f58347ddf4dfcd6a3b322"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_5a30f348f768d79f94ba2dfc3c"
        `);
    await queryRunner.query(`
            DROP TABLE "qa_posts"
        `);
  }
}
