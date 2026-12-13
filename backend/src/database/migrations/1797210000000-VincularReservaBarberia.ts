import type { MigrationInterface, QueryRunner } from 'typeorm';

export class VincularReservaBarberia1797210000000 implements MigrationInterface {

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE reservas ADD COLUMN barberia_id INT UNSIGNED NULL,
      ADD CONSTRAINT fk_reservas_barberia FOREIGN KEY (barberia_id) REFERENCES barberias(id)
    `);
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('ALTER TABLE reservas DROP FOREIGN KEY fk_reservas_barberia, DROP COLUMN barberia_id');
  }
}
