export class CrearMiembrosBarberia1796600000001 {
    async up(queryRunner) {
        await queryRunner.query(`
      CREATE TABLE miembros_barberia (
        barberia_id INT UNSIGNED NOT NULL,
        usuario_id INT UNSIGNED NOT NULL,
        rol ENUM('propietario', 'barbero') NOT NULL,
        PRIMARY KEY (barberia_id, usuario_id),
        FOREIGN KEY (barberia_id) REFERENCES barberias(id),
        FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
      )
    `);
    }
    async down(queryRunner) {
        await queryRunner.query('DROP TABLE miembros_barberia');
    }
}
//# sourceMappingURL=1796600000001-CrearMiembrosBarberia.js.map