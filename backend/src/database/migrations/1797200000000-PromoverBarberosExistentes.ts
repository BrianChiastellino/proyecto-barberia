import type { MigrationInterface, QueryRunner } from 'typeorm';

export class PromoverBarberosExistentes1797200000000 implements MigrationInterface {

  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      UPDATE usuarios u SET rol = 'barbero'
      WHERE u.rol = 'cliente' AND EXISTS (
        SELECT 1 FROM miembros_barberia m
        WHERE m.usuario_id = u.id AND m.rol = 'barbero'
      )
    `);
  }

  async down(): Promise<void> {
    throw new Error('Migración de datos irreversible: se desconoce el rol anterior de cada barbero.');
  }
}
