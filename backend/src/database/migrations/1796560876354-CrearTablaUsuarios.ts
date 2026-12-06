import type { MigrationInterface, QueryRunner } from 'typeorm';

export class CrearTablaUsuarios1796560876354 implements MigrationInterface {

    public async up( queryRunner: QueryRunner ): Promise<void> {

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

    public async down( queryRunner: QueryRunner ): Promise<void> {

        // Revertir esta migración elimina la tabla y sus usuarios.
        await queryRunner.query( 'DROP TABLE usuarios' );

    }

}