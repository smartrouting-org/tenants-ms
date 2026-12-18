import { MigrationInterface, QueryRunner } from 'typeorm'

export class tenants1634160563784 implements MigrationInterface {
  name = 'tenants1634160563784'

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE \`tenancy\` (\`id\` int NOT NULL AUTO_INCREMENT, \`name\` varchar(255) NOT NULL, \`dbHost\` varchar(255) NOT NULL, \`dbName\` varchar(255) NOT NULL, \`dbUser\` varchar(255) NOT NULL, \`dbPassword\` varchar(255) NOT NULL, \`dbPort\` varchar(255) NOT NULL, \`email\` varchar(60) NOT NULL, \`password\` varchar(255) NOT NULL, \`created_at\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updated_at\` timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), UNIQUE INDEX \`IDX_53823ab6f0fc6def2626c983f0\` (\`name\`), UNIQUE INDEX \`IDX_048934a7d76fd3f9faeeb61fe6\` (\`email\`), UNIQUE INDEX \`IDX_TENANCY_TENANTS_MS_DB_USER\` (\`dbUser\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    )
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX \`IDX_048934a7d76fd3f9faeeb61fe6\` ON \`tenancy\``)
    await queryRunner.query(`DROP INDEX \`IDX_53823ab6f0fc6def2626c983f0\` ON \`tenancy\``)
    await queryRunner.query(`DROP INDEX \`IDX_TENANCY_TENANTS_MS_DB_USER\` ON \`tenancy\``)
    await queryRunner.query(`DROP TABLE \`tenancy\``)
  }
}
