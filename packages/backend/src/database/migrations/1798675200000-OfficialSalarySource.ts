import type { MigrationInterface, QueryRunner } from 'typeorm';

export class OfficialSalarySource1798675200000 implements MigrationInterface {
  name = 'OfficialSalarySource1798675200000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "official_salaries"
            ADD "source" character varying(10) NOT NULL DEFAULT 'OPENAPI',
            ADD CONSTRAINT "CHK_official_salaries_source" CHECK ("source" IN ('OPENAPI', 'MOPS'))
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "official_salaries" DROP COLUMN "source"
        `);
  }
}
