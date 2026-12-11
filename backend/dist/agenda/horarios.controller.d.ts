import { SesionService } from '../auth/sesion.service.js';
import { HorariosService } from './horarios.service.js';
export declare class HorariosController {
    private readonly sesiones;
    private readonly horarios;
    constructor(sesiones: SesionService, horarios: HorariosService);
    listar(token?: string): Promise<import("./jornada.js").Jornada[]>;
    guardar(token: string | undefined, dia: string, datos: unknown): Promise<import("./jornada.js").Jornada | undefined>;
    quitar(token: string | undefined, dia: string): Promise<void>;
}
