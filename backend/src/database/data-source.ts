import { DataSource } from 'typeorm';

import { CrearTablaUsuarios1796560876354 } from './migrations/1796560876354-CrearTablaUsuarios.js';

import { CrearTablaSesiones1796567000000 } from './migrations/1796567000000-CrearTablaSesiones.js';

// La CLI usa las mismas credenciales que el backend.
export default new DataSource( {
    type: 'mysql',
    host: process.env.DB_HOST,
    port: Number( process.env.DB_PORT ),
    username: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,

    synchronize: false,
    migrations: [ CrearTablaUsuarios1796560876354, CrearTablaSesiones1796567000000 ],
} );