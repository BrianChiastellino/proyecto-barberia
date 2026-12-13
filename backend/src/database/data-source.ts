import { DataSource } from 'typeorm';

import { CrearTablaUsuarios1796560876354 } from './migrations/1796560876354-CrearTablaUsuarios.js';

import { CrearTablaSesiones1796567000000 } from './migrations/1796567000000-CrearTablaSesiones.js';

import { CrearHorariosBarberos1796568000000 } from './migrations/1796568000000-CrearHorariosBarberos.js';
import { CrearReservas1796568000001 } from './migrations/1796568000001-CrearReservas.js';

import { CrearBarberias1796600000000 } from './migrations/1796600000000-CrearBarberias.js';

import { CrearMiembrosBarberia1796600000001 } from './migrations/1796600000001-CrearMiembrosBarberia.js';

import { CrearInvitaciones1797000000000 } from './migrations/1797000000000-CrearInvitaciones.js';

import { CrearJornadasLocal1797100000000 } from './migrations/1797100000000-CrearJornadasLocal.js';

import { PromoverBarberosExistentes1797200000000 } from './migrations/1797200000000-PromoverBarberosExistentes.js';

import { VincularReservaBarberia1797210000000 } from './migrations/1797210000000-VincularReservaBarberia.js';

// La CLI usa las mismas credenciales que el backend.
export default new DataSource( {
    type: 'mysql',
    host: process.env.DB_HOST,
    port: Number( process.env.DB_PORT ),
    username: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,

    synchronize: false,
    migrations: [ CrearTablaUsuarios1796560876354, CrearTablaSesiones1796567000000, CrearHorariosBarberos1796568000000, CrearReservas1796568000001,
        CrearBarberias1796600000000,
        CrearMiembrosBarberia1796600000001, CrearInvitaciones1797000000000, CrearJornadasLocal1797100000000,
        PromoverBarberosExistentes1797200000000, VincularReservaBarberia1797210000000 ],
} );