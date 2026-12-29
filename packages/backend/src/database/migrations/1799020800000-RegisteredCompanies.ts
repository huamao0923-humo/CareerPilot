import type { MigrationInterface, QueryRunner } from 'typeorm';

export class RegisteredCompanies1799020800000 implements MigrationInterface {
  name = 'RegisteredCompanies1799020800000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            CREATE TABLE "registered_companies" (
                "taxId" character(8) NOT NULL,
                "name" character varying(200) NOT NULL,
                "searchKey" character varying(200) NOT NULL,
                "industry" character varying(50),
                "capital" bigint,
                CONSTRAINT "PK_registered_companies" PRIMARY KEY ("taxId")
            )
        `);
    // LIKE '開頭%' 在任何排序規則下都用得到索引
    await queryRunner.query(`
            CREATE INDEX "IDX_registered_companies_search" ON "registered_companies" ("searchKey" varchar_pattern_ops)
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            DROP TABLE "registered_companies"
        `);
  }
}
