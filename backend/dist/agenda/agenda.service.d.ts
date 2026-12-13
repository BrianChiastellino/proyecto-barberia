import { DataSource } from 'typeorm';
import type { Perfil } from '../auth/sesion.service.js';
export interface Cita {
    reservaId: number;
    inicio: string;
    fin: string;
    cliente: string;
}
export declare class AgendaService {
    private readonly db;
    constructor(db: DataSource);
    consultar(barbero: Perfil, fecha?: unknown, slug?: string): Promise<{
        barberoId: number;
        fecha: string;
        citas: Cita[];
        barberia?: {
            id: number;
            slug: string;
        } | undefined;
    }>;
}
