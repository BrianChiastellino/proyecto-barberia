export class CrearTablaSesiones1796567000000 {
    async up(queryRunner) {
        await queryRunner.query(`
      CREATE TABLE sesiones (
        token_hash BINARY(32) PRIMARY KEY,
        usuario_id INT UNSIGNED NOT NULL,
        vence_en DATETIME NOT NULL,
        FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
      )
    `);
    }
    async down(queryRunner) {
        await queryRunner.query('DROP TABLE sesiones');
    }
}
//# sourceMappingURL=1796567000000-CrearTablaSesiones.js.map