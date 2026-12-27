import type { MigrationInterface, QueryRunner } from 'typeorm';

export class Workplace1798934400000 implements MigrationInterface {
  name = 'Workplace1798934400000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            CREATE TABLE "workplace_reports" (
                "id" SERIAL NOT NULL,
                "userId" integer NOT NULL,
                "companyId" integer NOT NULL,
                "employment" character varying(10) NOT NULL,
                "afterHours" character varying(10),
                "leave" character varying(10),
                "voice" character varying(10),
                "raise" character varying(10),
                "criteria" character varying(10),
                "transfer" character varying(10),
                "mentor" character varying(10),
                "hours" character varying(10),
                "funding" character varying(10),
                "bond" character varying(10),
                "reviewStatus" character varying(20) NOT NULL DEFAULT 'PENDING',
                "version" integer NOT NULL DEFAULT '1',
                "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                CONSTRAINT "UQ_workplace_reports_user_company" UNIQUE ("userId", "companyId"),
                CONSTRAINT "CHK_workplace_reports_review_status" CHECK (
                    "reviewStatus" IN ('PENDING', 'INCLUDED', 'EXCLUDED')
                ),
                CONSTRAINT "CHK_workplace_reports_answered" CHECK (
                    num_nonnulls(
                        "afterHours",
                        "leave",
                        "voice",
                        "raise",
                        "criteria",
                        "transfer",
                        "mentor",
                        "hours",
                        "funding",
                        "bond"
                    ) > 0
                ),
                CONSTRAINT "CHK_workplace_reports_answers" CHECK (
                    "afterHours" IN ('YES', 'PARTLY', 'NO')
                    AND "leave" IN ('YES', 'PARTLY', 'NO')
                    AND "voice" IN ('YES', 'PARTLY', 'NO')
                    AND "raise" IN ('YES', 'PARTLY', 'NO')
                    AND "criteria" IN ('YES', 'PARTLY', 'NO')
                    AND "transfer" IN ('YES', 'PARTLY', 'NO')
                    AND "mentor" IN ('YES', 'PARTLY', 'NO')
                    AND "hours" IN ('YES', 'PARTLY', 'NO')
                    AND "funding" IN ('YES', 'PARTLY', 'NO')
                    AND "bond" IN ('YES', 'PARTLY', 'NO')
                ),
                CONSTRAINT "CHK_workplace_reports_employment" CHECK ("employment" IN ('CURRENT', 'FORMER')),
                CONSTRAINT "PK_047a665e5a9d64730e95a82a509" PRIMARY KEY ("id")
            )
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_900d09a7297a6d0a7fdd7c7f06" ON "workplace_reports" ("companyId", "reviewStatus")
        `);
    await queryRunner.query(`
            ALTER TABLE "moderation_logs"
            ADD "workplaceReportId" integer
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_0efa8a184b3a0e92aca63b9142" ON "moderation_logs" ("workplaceReportId")
        `);
    await queryRunner.query(`
            ALTER TABLE "workplace_reports"
            ADD CONSTRAINT "FK_3ee80ff34a0a498f05230da5ba1" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "workplace_reports"
            ADD CONSTRAINT "FK_3999780f01ac8a204cca414f426" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE RESTRICT ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "moderation_logs"
            ADD CONSTRAINT "FK_0efa8a184b3a0e92aca63b91427" FOREIGN KEY ("workplaceReportId") REFERENCES "workplace_reports"("id") ON DELETE
            SET NULL ON UPDATE NO ACTION
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "moderation_logs" DROP CONSTRAINT "FK_0efa8a184b3a0e92aca63b91427"
        `);
    await queryRunner.query(`
            ALTER TABLE "workplace_reports" DROP CONSTRAINT "FK_3999780f01ac8a204cca414f426"
        `);
    await queryRunner.query(`
            ALTER TABLE "workplace_reports" DROP CONSTRAINT "FK_3ee80ff34a0a498f05230da5ba1"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_0efa8a184b3a0e92aca63b9142"
        `);
    await queryRunner.query(`
            ALTER TABLE "moderation_logs" DROP COLUMN "workplaceReportId"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_900d09a7297a6d0a7fdd7c7f06"
        `);
    await queryRunner.query(`
            DROP TABLE "workplace_reports"
        `);
  }
}
