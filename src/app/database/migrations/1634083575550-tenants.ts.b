import {MigrationInterface, QueryRunner} from "typeorm";

export class tenants1634083575550 implements MigrationInterface {
    name = 'tenants1634083575550'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "tenancy" ("id" SERIAL NOT NULL, "name" character varying NOT NULL, "dbHost" character varying NOT NULL, "dbName" character varying NOT NULL, "dbUser" character varying NOT NULL, "dbPassword" character varying NOT NULL, "dbPort" character varying NOT NULL, "email" character varying(60) NOT NULL, "password" character varying(255) NOT NULL, "created_at" TIMESTAMP NOT NULL DEFAULT ('now'::text)::timestamp(6) with time zone, "updated_at" TIMESTAMP NOT NULL DEFAULT ('now'::text)::timestamp(6) with time zone, CONSTRAINT "UQ_53823ab6f0fc6def2626c983f0b" UNIQUE ("name"), CONSTRAINT "UQ_048934a7d76fd3f9faeeb61fe62" UNIQUE ("email"), CONSTRAINT "PK_c98009ac41a45bd29d8a56431ce" PRIMARY KEY ("id"))`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE "tenancy"`);
    }

}
