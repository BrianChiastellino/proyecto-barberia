import { DataSource } from 'typeorm';
import { DisponibilidadService } from '../agenda/disponibilidad.service.js';
import type { Perfil } from '../auth/sesion.service.js';
export declare class ReservasService {
    private readonly db;
    private readonly agenda;
    constructor(db: DataSource, agenda: DisponibilidadService);
    confirmar(cliente: Perfil, datos: unknown): Promise<{
        estado: string;
        inicio: string;
        fin: string;
        id: number;
        barberoId: number;
        clienteId: number;
        fecha: string;
    }>;
}
