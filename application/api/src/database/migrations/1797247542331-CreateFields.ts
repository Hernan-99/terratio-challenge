import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateFields1797247542331 implements MigrationInterface {
  name = 'CreateFields1797247542331';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "fields" ("id" integer NOT NULL, "name" character varying(150) NOT NULL, "crop" character varying(100) NOT NULL, "geometry" jsonb NOT NULL, "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_ee7a215c6cd77a59e2cb3b59d41" PRIMARY KEY ("id"))`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "fields"`);
  }
}
