export class PromoverBarberosExistentes1797200000000 {
    async up(queryRunner) {
        await queryRunner.query(`
      UPDATE usuarios u SET rol = 'barbero'
      WHERE u.rol = 'cliente' AND EXISTS (
        SELECT 1 FROM miembros_barberia m
        WHERE m.usuario_id = u.id AND m.rol = 'barbero'
      )
    `);
    }
    async down() {
        throw new Error('Migración de datos irreversible: se desconoce el rol anterior de cada barbero.');
    }
}
//# sourceMappingURL=1797200000000-PromoverBarberosExistentes.js.map