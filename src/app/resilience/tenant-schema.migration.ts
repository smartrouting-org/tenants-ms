import type { MigrationInterface, QueryRunner } from 'typeorm'
export class TenantSchema1800000000000 implements MigrationInterface {
  async up(runner: QueryRunner): Promise<void> {
    await runner.query(
      "CREATE TABLE IF NOT EXISTS roles (id int NOT NULL AUTO_INCREMENT PRIMARY KEY, name varchar(20) NOT NULL, description varchar(20) NULL, status varchar(8) NOT NULL DEFAULT 'ACTIVE', created_at timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), updated_at timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6)) ENGINE=InnoDB",
    )
    await runner.query(
      "CREATE TABLE IF NOT EXISTS users (id int NOT NULL AUTO_INCREMENT PRIMARY KEY, email varchar(50) NOT NULL UNIQUE, password varchar(255) NOT NULL, status varchar(8) NOT NULL DEFAULT 'ACTIVE', created_at timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), updated_at timestamp(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6)) ENGINE=InnoDB",
    )
    await runner.query(
      'CREATE TABLE IF NOT EXISTS user_roles (user_id int NOT NULL, role_id int NOT NULL, PRIMARY KEY(user_id, role_id), FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE, FOREIGN KEY(role_id) REFERENCES roles(id) ON DELETE CASCADE) ENGINE=InnoDB',
    )
    await runner.query(
      "INSERT INTO roles (name, description, status) SELECT 'GENERAL', 'Rol General', 'ACTIVE' WHERE NOT EXISTS (SELECT 1 FROM roles WHERE name = 'GENERAL')",
    )
  }
  async down(): Promise<void> {
    throw new Error('Bootstrap tenant no destructivo; reversión manual requerida')
  }
}
