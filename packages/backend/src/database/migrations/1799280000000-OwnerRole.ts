import type { MigrationInterface, QueryRunner } from 'typeorm';

export class OwnerRole1799280000000 implements MigrationInterface {
  name = 'OwnerRole1799280000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "users" DROP CONSTRAINT "CHK_users_role"
        `);
    await queryRunner.query(`
            ALTER TABLE "users"
            ADD CONSTRAINT "CHK_users_role" CHECK ("role" IN ('USER', 'MODERATOR', 'ADMIN', 'OWNER'))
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
                        'GRANT_ADMIN',
                        'REVOKE_ADMIN',
                        'EDIT_COMPANY',
                        'ACTIVATE_COMPANY',
                        'MERGE_COMPANY'
                    )
                )
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // 舊的結構記不了這些動作與身分
    await queryRunner.query(`
            DELETE FROM "moderation_logs"
            WHERE "action" IN ('GRANT_ADMIN', 'REVOKE_ADMIN')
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
            UPDATE "users" SET "role" = 'ADMIN' WHERE "role" = 'OWNER'
        `);
    await queryRunner.query(`
            ALTER TABLE "users"
            ADD CONSTRAINT "CHK_users_role" CHECK ("role" IN ('USER', 'MODERATOR', 'ADMIN'))
        `);
  }
}
