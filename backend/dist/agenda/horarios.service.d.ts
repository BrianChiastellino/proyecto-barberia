import { DataSource } from 'typeorm';
import type { Perfil } from '../auth/sesion.service.js';
export interface Jornada {
    dia: number;
    inicio: string;
    fin: string;
    duracion: number;
}
export declare class HorariosService {
    private readonly db;
    constructor(db: DataSource);
    listar(perfil: Perfil): Promise<Jornada[]>;
    cambiar(perfil: Perfil, diaTexto: string, cambio: {
        datos: unknown;
    } | null): Promise<Jornada | undefined>;
}
