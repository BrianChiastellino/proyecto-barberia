import { SesionService } from '../auth/sesion.service.js';
import { ReservasService } from './reservas.service.js';
export declare class ReservasController {
    private readonly sesiones;
    private readonly reservas;
    constructor(sesiones: SesionService, reservas: ReservasService);
    listarPropias(autorizacion: string | undefined): Promise<import("./reservas.service.js").ReservaPropia[]>;
    cancelar(autorizacion: string | undefined, id: string): Promise<{
        id: number;
        estado: string;
    }>;
    confirmarEnLocal(slug: string, autorizacion: string | undefined, datos: unknown): Promise<{
        estado: string;
        inicio: string;
        fin: string;
        id: number;
        barberoId: number;
        clienteId: number;
        fecha: string;
        barberiaId?: number | undefined;
    }>;
    confirmar(autorizacion: string | undefined, datos: unknown): Promise<{
        estado: string;
        inicio: string;
        fin: string;
        id: number;
        barberoId: number;
        clienteId: number;
        fecha: string;
        barberiaId?: number | undefined;
    }>;
}
