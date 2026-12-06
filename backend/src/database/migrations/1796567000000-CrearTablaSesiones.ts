import type { MigrationInterface, QueryRunner } from 'typeorm';

export class CrearTablaSesiones1796567000000 implements MigrationInterface {

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE sesiones (
        token_hash BINARY(32) PRIMARY KEY,
        usuario_id INT UNSIGNED NOT NULL,
        vence_en DATETIME NOT NULL,
        FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
      )
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE sesiones');
  }
}
