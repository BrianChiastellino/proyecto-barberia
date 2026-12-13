import { DataSource } from 'typeorm';
import type { Perfil } from '../auth/sesion.service.js';
import { type Jornada } from './jornada.js';
export declare class HorariosService {
    private readonly db;
    constructor(db: DataSource);
    listarEnLocal(slug: string, perfil: Perfil): Promise<Jornada[]>;
    guardarEnLocal(slug: string, perfil: Perfil, diaTexto: string, datos: unknown): Promise<{
        dia: number;
        inicio: string;
        fin: string;
        duracion: number;
        barberoId: number;
    } | undefined>;
    listar(perfil: Perfil): Promise<Jornada[]>;
    cambiar(perfil: Perfil, diaTexto: string, cambio: {
        datos: unknown;
    } | null): Promise<Jornada | undefined>;
}
