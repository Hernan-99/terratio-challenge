import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateMonitoringRecords1797247764621 implements MigrationInterface {
  name = 'CreateMonitoringRecords1797247764621';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "monitoring_records" ("id" uuid NOT NULL, "field_id" integer NOT NULL, "pest" character varying(50) NOT NULL, "count" integer NOT NULL, "observation" text, "photo_url" character varying(255), "recorded_at" TIMESTAMP WITH TIME ZONE NOT NULL, "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "CHK_7a5f303935e4487a14e2bce8c6" CHECK ("pest" IN ('Chinche', 'Isoca', 'Trips', 'Arañuela', 'Pulgón')), CONSTRAINT "CHK_a0cb9881c21575efa43597d134" CHECK ("count" BETWEEN 0 AND 50), CONSTRAINT "PK_b091455f0257c7b0913854449ae" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_ae3cf2faa72705aeb199f7c4fb" ON "monitoring_records"  ("field_id", "recorded_at") `,
    );
    await queryRunner.query(
      `ALTER TABLE "monitoring_records" ADD CONSTRAINT "FK_b2b99542ba446e37a5f09dc7044" FOREIGN KEY ("field_id") REFERENCES "fields"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "monitoring_records" DROP CONSTRAINT "FK_b2b99542ba446e37a5f09dc7044"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_ae3cf2faa72705aeb199f7c4fb"`,
    );
    await queryRunner.query(`DROP TABLE "monitoring_records"`);
  }
}
