import { SesionService } from '../auth/sesion.service.js';
import { AgendaService } from './agenda.service.js';
export declare class AgendaController {
    private readonly sesiones;
    private readonly agenda;
    constructor(sesiones: SesionService, agenda: AgendaService);
    consultarEnLocal(slug: string, autorizacion: string | undefined, fecha: unknown): Promise<{
        barberoId: number;
        fecha: string;
        citas: import("./agenda.service.js").Cita[];
        barberia?: {
            id: number;
            slug: string;
        } | undefined;
    }>;
    consultar(autorizacion: string | undefined, fecha: unknown): Promise<{
        barberoId: number;
        fecha: string;
        citas: import("./agenda.service.js").Cita[];
        barberia?: {
            id: number;
            slug: string;
        } | undefined;
    }>;
}
