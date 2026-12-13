import { SesionService } from '../auth/sesion.service.js';
import { DisponibilidadService } from './disponibilidad.service.js';
import { HorariosService } from './horarios.service.js';
export declare class AgendaLocalController {
    private readonly sesiones;
    private readonly horarios;
    private readonly disponibilidad;
    constructor(sesiones: SesionService, horarios: HorariosService, disponibilidad: DisponibilidadService);
    guardar(token: string | undefined, slug: string, dia: string, datos: unknown): Promise<{
        dia: number;
        inicio: string;
        fin: string;
        duracion: number;
        barberoId: number;
    } | undefined>;
    listar(slug: string, token?: string): Promise<import("./jornada.js").Jornada[]>;
    quitar(slug: string, dia: string, token?: string): Promise<void>;
    consultar(slug: string, id: string, fecha: unknown): Promise<{
        barberoId: number;
        fecha: string;
        turnos: {
            inicio: string;
            fin: string;
        }[];
    }>;
}
