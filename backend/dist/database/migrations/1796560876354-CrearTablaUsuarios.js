export class CrearTablaUsuarios1796560876354 {
    async up(queryRunner) {
        await queryRunner.query(`
            CREATE TABLE usuarios (
                id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,

                nombre VARCHAR(100) NOT NULL,
                apellido VARCHAR(100) NOT NULL,
                email VARCHAR(255) NOT NULL UNIQUE,
                password_hash VARCHAR(255) NOT NULL,

                -- El registro público crea clientes por defecto.
                rol ENUM('cliente', 'barbero') NOT NULL DEFAULT 'cliente',
                es_propietario BOOLEAN NOT NULL DEFAULT FALSE,

                activo BOOLEAN NOT NULL DEFAULT TRUE,
                creado_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

                -- Solo un barbero puede ser propietario del local.
                CONSTRAINT chk_usuarios_propietario
                    CHECK (es_propietario = FALSE OR rol = 'barbero')
            )
        `);
    }
    async down(queryRunner) {
        await queryRunner.query('DROP TABLE usuarios');
    }
}
//# sourceMappingURL=1796560876354-CrearTablaUsuarios.js.map