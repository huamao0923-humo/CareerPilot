import type { MigrationInterface, QueryRunner } from 'typeorm';

export class UserProfiles1799193600000 implements MigrationInterface {
  name = 'UserProfiles1799193600000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            CREATE TABLE "user_experiences" (
                "id" SERIAL NOT NULL,
                "userId" integer NOT NULL,
                "companyName" character varying(200) NOT NULL,
                "jobTitle" character varying(50) NOT NULL,
                "startMonth" character(7) NOT NULL,
                "endMonth" character(7),
                "description" character varying(1000),
                "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                CONSTRAINT "CHK_user_experiences_months" CHECK (
                    "startMonth" ~ '^[0-9]{4}-(0[1-9]|1[0-2])$'
                    AND "endMonth" ~ '^[0-9]{4}-(0[1-9]|1[0-2])$'
                    AND "endMonth" >= "startMonth"
                ),
                CONSTRAINT "PK_c3a486fae38693dcfd3b2cfd377" PRIMARY KEY ("id")
            )
        `);
    await queryRunner.query(`
            CREATE INDEX "IDX_a12c3bda70c000a3d6e24a6637" ON "user_experiences" ("userId")
        `);
    await queryRunner.query(`
            CREATE TABLE "user_profiles" (
                "userId" integer NOT NULL,
                "jobStatus" character varying(10),
                "roleId" integer,
                "yearsExperience" smallint,
                "city" character varying(20),
                "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                CONSTRAINT "CHK_user_profiles_experience" CHECK (
                    "yearsExperience" BETWEEN 0 AND 60
                ),
                CONSTRAINT "CHK_user_profiles_job_status" CHECK (
                    "jobStatus" IN ('EMPLOYED', 'OPEN', 'SEEKING', 'STUDENT')
                ),
                CONSTRAINT "PK_8481388d6325e752cd4d7e26c6d" PRIMARY KEY ("userId")
            )
        `);
    await queryRunner.query(`
            ALTER TABLE "user_experiences"
            ADD CONSTRAINT "FK_a12c3bda70c000a3d6e24a66377" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "user_profiles"
            ADD CONSTRAINT "FK_8481388d6325e752cd4d7e26c6d" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "user_profiles"
            ADD CONSTRAINT "FK_24ae6fd0e87d92677e9fcbd6aa0" FOREIGN KEY ("roleId") REFERENCES "job_roles"("id") ON DELETE
            SET NULL ON UPDATE NO ACTION
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            ALTER TABLE "user_profiles" DROP CONSTRAINT "FK_24ae6fd0e87d92677e9fcbd6aa0"
        `);
    await queryRunner.query(`
            ALTER TABLE "user_profiles" DROP CONSTRAINT "FK_8481388d6325e752cd4d7e26c6d"
        `);
    await queryRunner.query(`
            ALTER TABLE "user_experiences" DROP CONSTRAINT "FK_a12c3bda70c000a3d6e24a66377"
        `);
    await queryRunner.query(`
            DROP TABLE "user_profiles"
        `);
    await queryRunner.query(`
            DROP INDEX "public"."IDX_a12c3bda70c000a3d6e24a6637"
        `);
    await queryRunner.query(`
            DROP TABLE "user_experiences"
        `);
  }
}
