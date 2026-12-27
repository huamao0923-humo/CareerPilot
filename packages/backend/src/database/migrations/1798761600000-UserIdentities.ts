import type { MigrationInterface, QueryRunner } from 'typeorm';

export class UserIdentities1798761600000 implements MigrationInterface {
  name = 'UserIdentities1798761600000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
            CREATE TABLE "user_identities" (
                "id" SERIAL NOT NULL,
                "userId" integer NOT NULL,
                "provider" character varying(10) NOT NULL,
                "subject" character varying(255) NOT NULL,
                "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
                CONSTRAINT "UQ_b1e6d4f045f89df69900dfbabc5" UNIQUE ("userId", "provider"),
                CONSTRAINT "UQ_ad3f47ebbf0a5521265b4ea2c28" UNIQUE ("provider", "subject"),
                CONSTRAINT "CHK_user_identities_provider" CHECK ("provider" IN ('google', 'line')),
                CONSTRAINT "PK_e23bff04e9c3e7b785e442b262c" PRIMARY KEY ("id")
            )
        `);
    await queryRunner.query(`
            ALTER TABLE "user_identities"
            ADD CONSTRAINT "FK_084cef3785217102f222e90ea7c" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION
        `);
    await queryRunner.query(`
            ALTER TABLE "users"
            ALTER COLUMN "password" DROP NOT NULL
        `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // '!' 不是有效的雜湊，永遠比對不過；帳號保留，可用忘記密碼設定密碼
    await queryRunner.query(`
            UPDATE "users"
            SET "password" = '!'
            WHERE "password" IS NULL
        `);
    await queryRunner.query(`
            ALTER TABLE "users"
            ALTER COLUMN "password"
            SET NOT NULL
        `);
    await queryRunner.query(`
            DROP TABLE "user_identities"
        `);
  }
}
