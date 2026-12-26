import type { MigrationInterface, QueryRunner } from 'typeorm';

export class JobOpenings1798329600000 implements MigrationInterface {
  name = 'JobOpenings1798329600000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            CREATE TABLE "job_openings" (
                "id" character varying(20) NOT NULL,
                "title" character varying(100) NOT NULL,
                "employer" character varying(100) NOT NULL,
                "partTime" boolean NOT NULL,
                "categoryCode" character(2) NOT NULL,
                "category" character varying(30) NOT NULL,
                "city" character varying(10) NOT NULL,
                "district" character varying(10),
                "salaryType" character varying(20) NOT NULL,
                "salaryMin" integer,
                "salaryMax" integer,
                "experience" character varying(20) NOT NULL,
                "education" character varying(20) NOT NULL,
                "url" character varying(300) NOT NULL,
                "updatedOn" date NOT NULL,
                "closesOn" date,
                "importedAt" TIMESTAMP WITH TIME ZONE NOT NULL,
                CONSTRAINT "CHK_job_openings_salary_type" CHECK ("salaryType" IN ('MONTHLY', 'HOURLY', 'DAILY', 'PIECE', 'OVER_40K')),
                CONSTRAINT "PK_job_openings" PRIMARY KEY ("id")
            )
        `);
    await queryRunner.query(
      `CREATE INDEX "IDX_job_openings_city_district" ON "job_openings" ("city", "district")`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_job_openings_category_city" ON "job_openings" ("categoryCode", "city")`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "job_openings"`);
  }
}
