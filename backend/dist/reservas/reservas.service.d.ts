import { DataSource } from 'typeorm';
import { DisponibilidadService } from '../agenda/disponibilidad.service.js';
import type { Perfil } from '../auth/sesion.service.js';
export interface ReservaPropia {
    id: number;
    barberoId: number;
    clienteId: number;
    barbero: string;
    barberiaId: number | null;
    fecha: string;
    inicio: string;
    fin: string;
    estado: 'confirmada' | 'cancelada';
}
export declare class ReservasService {
    private readonly db;
    private readonly agenda;
    constructor(db: DataSource, agenda: DisponibilidadService);
    listarPropias(cliente: Perfil): Promise<ReservaPropia[]>;
    cancelar(cliente: Perfil, id: string): Promise<{
        id: number;
        estado: string;
    }>;
    confirmar(cliente: Perfil, datos: unknown, slug?: string): Promise<{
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
