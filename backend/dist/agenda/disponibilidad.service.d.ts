import { DataSource } from 'typeorm';
export declare class DisponibilidadService {
    private readonly db;
    constructor(db: DataSource);
    consultar(id: string, fecha: unknown, conexion?: Pick<DataSource, 'query'>): Promise<{
        barberoId: number;
        fecha: string;
        turnos: {
            inicio: string;
            fin: string;
        }[];
    }>;
}
