import { DisponibilidadService } from './disponibilidad.service.js';
export declare class DisponibilidadController {
    private readonly disponibilidad;
    constructor(disponibilidad: DisponibilidadService);
    consultar(id: string, fecha: unknown): Promise<{
        barberoId: number;
        fecha: string;
        turnos: {
            inicio: string;
            fin: string;
        }[];
    }>;
}
