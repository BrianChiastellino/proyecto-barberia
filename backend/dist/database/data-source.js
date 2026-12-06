import { DataSource } from 'typeorm';
import { CrearTablaUsuarios1796560876354 } from './migrations/1796560876354-CrearTablaUsuarios.js';
export default new DataSource({
    type: 'mysql',
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    username: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    synchronize: false,
    migrations: [CrearTablaUsuarios1796560876354],
});
//# sourceMappingURL=data-source.js.map