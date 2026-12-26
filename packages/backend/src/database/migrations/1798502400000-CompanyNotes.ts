import type { MigrationInterface, QueryRunner } from 'typeorm';

export class CompanyNotes1798502400000 implements MigrationInterface {
  name = 'CompanyNotes1798502400000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "editorial_items" DROP CONSTRAINT "CHK_editorial_items_kind"
        `);
    await queryRunner.query(`
            ALTER TABLE "editorial_items"
            ADD CONSTRAINT "CHK_editorial_items_kind" CHECK (
                "kind" IN (
                    'DEPARTMENTS',
                    'HIRING_GUIDE',
                    'COMPANY_GUIDE',
                    'COMPANY_NOTES',
                    'ROLE_PREP'
                )
            )
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            DELETE FROM "editorial_items"
            WHERE "kind" = 'COMPANY_NOTES'
        `);
    await queryRunner.query(`
            ALTER TABLE "editorial_items" DROP CONSTRAINT "CHK_editorial_items_kind"
        `);
    await queryRunner.query(`
            ALTER TABLE "editorial_items"
            ADD CONSTRAINT "CHK_editorial_items_kind" CHECK (
                "kind" IN (
                    'DEPARTMENTS',
                    'HIRING_GUIDE',
                    'COMPANY_GUIDE',
                    'ROLE_PREP'
                )
            )
        `);
  }
}
