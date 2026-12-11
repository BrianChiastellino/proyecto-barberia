export class CrearBarberias1796600000000 {
    async up(queryRunner) {
        await queryRunner.query(`
      CREATE TABLE barberias (
        id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
        nombre VARCHAR(100) NOT NULL,
        slug VARCHAR(80) CHARACTER SET ascii COLLATE ascii_bin NOT NULL UNIQUE
      )
    `);
    }
    async down(queryRunner) {
        await queryRunner.query('DROP TABLE barberias');
    }
}
//# sourceMappingURL=1796600000000-CrearBarberias.js.map