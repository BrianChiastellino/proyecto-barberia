import { DataSource } from 'typeorm';
export declare class DisponibilidadService {
    private readonly db;
    constructor(db: DataSource);
    consultarEnLocal(slug: string, barberoId: string, fecha: unknown): Promise<{
        barberoId: number;
        fecha: string;
        turnos: {
            inicio: string;
            fin: string;
        }[];
    }>;
    consultar(id: string, fecha: unknown, conexion?: Pick<DataSource, 'query'>, slug?: string): Promise<{
        barberoId: number;
        fecha: string;
        turnos: {
            inicio: string;
            fin: string;
        }[];
    }>;
}
