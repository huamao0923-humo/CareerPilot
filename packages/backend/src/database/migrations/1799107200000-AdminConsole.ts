import type { MigrationInterface, QueryRunner } from 'typeorm';

export class AdminConsole1799107200000 implements MigrationInterface {
  name = 'AdminConsole1799107200000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "users"
            ADD "suspendedAt" TIMESTAMP WITH TIME ZONE
        `);
    await queryRunner.query(`
            ALTER TABLE "companies"
            ADD "editedFields" text array NOT NULL DEFAULT '{}'
        `);
    await queryRunner.query(`
            ALTER TABLE "moderation_logs"
            ADD "companyId" integer
        `);
    await queryRunner.query(`
            ALTER TABLE "moderation_logs"
            ADD "memberId" integer
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_e5d085bc509e20c1afdd3e84e6" ON "moderation_logs" ("companyId")
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_47849406da0204cb11fda11001" ON "moderation_logs" ("memberId")
        `);
    await queryRunner.query(`
            ALTER TABLE "moderation_logs"
            ADD CONSTRAINT "FK_e5d085bc509e20c1afdd3e84e61" FOREIGN KEY ("companyId") REFERENCES "companies"("id") ON DELETE
            SET NULL ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "moderation_logs"
            ADD CONSTRAINT "FK_47849406da0204cb11fda110015" FOREIGN KEY ("memberId") REFERENCES "users"("id") ON DELETE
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
                        'WITHDRAW',
                        'INCLUDE',
                        'EXCLUDE',
                        'SUSPEND',
                        'UNSUSPEND',
                        'GRANT_MODERATOR',
                        'REVOKE_MODERATOR',
                        'EDIT_COMPANY',
                        'ACTIVATE_COMPANY',
                        'MERGE_COMPANY'
                    )
                )
        `);
    await queryRunner.query(`
            ALTER TABLE "users" DROP CONSTRAINT "CHK_users_role"
        `);
    await queryRunner.query(`
            ALTER TABLE "users"
            ADD CONSTRAINT "CHK_users_role" CHECK ("role" IN ('USER', 'MODERATOR', 'ADMIN'))
        `);
    // 之前的審核員就是最高權限，改版後由他們管理會員與公司
    await queryRunner.query(`
            UPDATE "users" SET "role" = 'ADMIN' WHERE "role" = 'MODERATOR'
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // 舊的結構記不了這些動作與身分
    await queryRunner.query(`
            DELETE FROM "moderation_logs"
            WHERE "action" IN (
                    'SUSPEND',
                    'UNSUSPEND',
                    'GRANT_MODERATOR',
                    'REVOKE_MODERATOR',
                    'EDIT_COMPANY',
                    'ACTIVATE_COMPANY',
                    'MERGE_COMPANY'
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
    await queryRunner.query(`
            ALTER TABLE "users" DROP CONSTRAINT "CHK_users_role"
        `);
    await queryRunner.query(`
            UPDATE "users" SET "role" = 'MODERATOR' WHERE "role" = 'ADMIN'
        `);
    await queryRunner.query(`
            ALTER TABLE "users"
            ADD CONSTRAINT "CHK_users_role" CHECK ("role" IN ('USER', 'MODERATOR'))
        `);
    await queryRunner.query(`
            ALTER TABLE "moderation_logs" DROP CONSTRAINT "FK_47849406da0204cb11fda110015"
        `);
    await queryRunner.query(`
            ALTER TABLE "moderation_logs" DROP CONSTRAINT "FK_e5d085bc509e20c1afdd3e84e61"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_47849406da0204cb11fda11001"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_e5d085bc509e20c1afdd3e84e6"
        `);
    await queryRunner.query(`
            ALTER TABLE "moderation_logs" DROP COLUMN "memberId"
        `);
    await queryRunner.query(`
            ALTER TABLE "moderation_logs" DROP COLUMN "companyId"
        `);
    await queryRunner.query(`
            ALTER TABLE "companies" DROP COLUMN "editedFields"
        `);
    await queryRunner.query(`
            ALTER TABLE "users" DROP COLUMN "suspendedAt"
        `);
  }
}
