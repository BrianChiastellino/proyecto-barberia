export class CrearJornadasLocal1797100000000 {
    async up(queryRunner) {
        await queryRunner.query(`
      CREATE TABLE horarios_barberia (
        barberia_id INT UNSIGNED NOT NULL,
        barbero_id INT UNSIGNED NOT NULL,
        dia_semana TINYINT UNSIGNED NOT NULL CHECK (dia_semana BETWEEN 1 AND 7),
        inicio_min SMALLINT UNSIGNED NOT NULL,
        fin_min SMALLINT UNSIGNED NOT NULL,
        duracion_min TINYINT UNSIGNED NOT NULL CHECK (duracion_min IN (15, 30, 45, 60)),
        PRIMARY KEY (barberia_id, barbero_id, dia_semana),
        FOREIGN KEY (barberia_id, barbero_id) REFERENCES miembros_barberia(barberia_id, usuario_id),
        CHECK (inicio_min < fin_min AND fin_min <= 1440)
      )
    `);
    }
    async down(queryRunner) {
        await queryRunner.query('DROP TABLE horarios_barberia');
    }
}
//# sourceMappingURL=1797100000000-CrearJornadasLocal.js.map