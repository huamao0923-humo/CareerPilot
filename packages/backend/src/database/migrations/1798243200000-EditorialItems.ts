import type { MigrationInterface, QueryRunner } from 'typeorm';

export class EditorialItems1798243200000 implements MigrationInterface {
  name = 'EditorialItems1798243200000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            CREATE TABLE "editorial_items" (
                "id" SERIAL NOT NULL,
                "kind" character varying(20) NOT NULL,
                "itemKey" character varying(500) NOT NULL,
                "companyId" integer,
                "roleSlugs" text array NOT NULL DEFAULT '{}',
                "payload" jsonb NOT NULL,
                "contentHash" character(64) NOT NULL,
                "status" character varying(20) NOT NULL DEFAULT 'PENDING',
                "reviewedAt" TIMESTAMP WITH TIME ZONE,
                "reviewedByUserId" integer,
                "note" character varying(500),
                "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                CONSTRAINT "UQ_2de2981a3c66a9ffb8e784b7596" UNIQUE ("kind", "itemKey"),
                CONSTRAINT "CHK_editorial_items_status" CHECK (
                    "status" IN ('PENDING', 'PUBLISHED', 'WITHDRAWN')
                ),
                CONSTRAINT "CHK_editorial_items_kind" CHECK (
                    "kind" IN (
                        'DEPARTMENTS',
                        'HIRING_GUIDE',
                        'COMPANY_GUIDE',
                        'ROLE_PREP'
                    )
                ),
                CONSTRAINT "PK_103649aba73f6feed47c83d6b99" PRIMARY KEY ("id")
            )
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_c65d2645795d204a745f134363" ON "editorial_items" ("companyId")
        `);
    await queryRunner.query(`
            ALTER TABLE "moderation_logs"
            ADD "editorialItemId" integer
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_86436e29416b033cde290039e6" ON "moderation_logs" ("editorialItemId")
        `);
    await queryRunner.query(`
            ALTER TABLE "editorial_items"
            ADD CONSTRAINT "FK_c65d2645795d204a745f1343635" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE RESTRICT ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "editorial_items"
            ADD CONSTRAINT "FK_88c50a283f500f9619678000503" FOREIGN KEY ("reviewedByUserId") REFERENCES "users"("id") ON DELETE
            SET NULL ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "moderation_logs"
            ADD CONSTRAINT "FK_86436e29416b033cde290039e69" FOREIGN KEY ("editorialItemId") REFERENCES "editorial_items"("id") ON DELETE
            SET NULL ON UPDATE NO ACTION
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
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // 舊的結構無法記錄編輯內容的審核，還原時一併刪除
    await queryRunner.query(`
            DELETE FROM "moderation_logs"
            WHERE "editorialItemId" IS NOT NULL OR "action" = 'WITHDRAW'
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
                        'RESOLVE_REPORT'
                    )
                )
        `);
    await queryRunner.query(`
            ALTER TABLE "moderation_logs" DROP CONSTRAINT "FK_86436e29416b033cde290039e69"
        `);
    await queryRunner.query(`
            ALTER TABLE "editorial_items" DROP CONSTRAINT "FK_88c50a283f500f9619678000503"
        `);
    await queryRunner.query(`
            ALTER TABLE "editorial_items" DROP CONSTRAINT "FK_c65d2645795d204a745f1343635"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_86436e29416b033cde290039e6"
        `);
    await queryRunner.query(`
            ALTER TABLE "moderation_logs" DROP COLUMN "editorialItemId"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_c65d2645795d204a745f134363"
        `);
    await queryRunner.query(`
            DROP TABLE "editorial_items"
        `);
  }
}
