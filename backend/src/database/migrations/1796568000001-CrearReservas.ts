import type { MigrationInterface, QueryRunner } from 'typeorm';

export class CrearReservas1796568000001 implements MigrationInterface {

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE reservas (
        id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        barbero_id INT UNSIGNED NOT NULL,
        cliente_id INT UNSIGNED NOT NULL,
        fecha DATE NOT NULL,
        inicio_min SMALLINT UNSIGNED NOT NULL,
        fin_min SMALLINT UNSIGNED NOT NULL,
        estado ENUM('confirmada', 'cancelada') NOT NULL DEFAULT 'confirmada',
        INDEX (barbero_id, fecha, estado),
        FOREIGN KEY (barbero_id) REFERENCES usuarios(id),
        FOREIGN KEY (cliente_id) REFERENCES usuarios(id),
        CHECK (inicio_min < fin_min AND fin_min <= 1440)
      )
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('DROP TABLE reservas');
  }
}
