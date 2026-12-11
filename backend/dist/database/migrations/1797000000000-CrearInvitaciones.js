export class CrearInvitaciones1797000000000 {
    async up(queryRunner) {
        await queryRunner.query(`
      CREATE TABLE invitaciones_barberia (
        barberia_id INT UNSIGNED NOT NULL,
        email VARCHAR(255) NOT NULL,
        codigo_hash BINARY(32) NOT NULL UNIQUE,
        vence_en DATETIME NOT NULL,
        PRIMARY KEY (barberia_id, email),
        FOREIGN KEY (barberia_id) REFERENCES barberias(id)
      )
    `);
    }
    async down(queryRunner) {
        await queryRunner.query('DROP TABLE invitaciones_barberia');
    }
}
//# sourceMappingURL=1797000000000-CrearInvitaciones.js.map