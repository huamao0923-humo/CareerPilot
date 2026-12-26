import type { MigrationInterface, QueryRunner } from 'typeorm';

export class CompanyRegistry1798588800000 implements MigrationInterface {
  name = 'CompanyRegistry1798588800000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "companies"
            ADD "sizeBand" character varying(10),
            ADD "sizeBasis" character varying(10),
            ADD "sizeAsOf" character varying(7)
        `);
    await queryRunner.query(`
            ALTER TABLE "companies" DROP CONSTRAINT "CHK_companies_market"
        `);
    await queryRunner.query(`
            ALTER TABLE "companies"
            ADD CONSTRAINT "CHK_companies_market" CHECK (
                "market" IN ('TWSE', 'TPEX', 'EMERGING', 'PUBLIC')
            ),
            ADD CONSTRAINT "CHK_companies_sizeBand" CHECK (
                "sizeBand" IN (
                    '1-66',
                    '67-199',
                    '200-499',
                    '500-999',
                    '1000-4999',
                    '5000+'
                )
            ),
            ADD CONSTRAINT "CHK_companies_sizeBasis" CHECK ("sizeBasis" IN ('FILING', 'QUOTA')),
            ADD CONSTRAINT "CHK_companies_size" CHECK (
                ("sizeBand" IS NULL) = ("sizeBasis" IS NULL)
                AND ("sizeBand" IS NULL) = ("sizeAsOf" IS NULL)
            )
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            UPDATE "companies"
            SET "market" = NULL
            WHERE "market" IN ('EMERGING', 'PUBLIC')
        `);
    await queryRunner.query(`
            ALTER TABLE "companies"
            DROP CONSTRAINT "CHK_companies_size",
            DROP CONSTRAINT "CHK_companies_sizeBasis",
            DROP CONSTRAINT "CHK_companies_sizeBand",
            DROP CONSTRAINT "CHK_companies_market"
        `);
    await queryRunner.query(`
            ALTER TABLE "companies"
            ADD CONSTRAINT "CHK_companies_market" CHECK ("market" IN ('TWSE', 'TPEX'))
        `);
    await queryRunner.query(`
            ALTER TABLE "companies" DROP COLUMN "sizeAsOf",
                DROP COLUMN "sizeBasis",
                DROP COLUMN "sizeBand"
        `);
  }
}
