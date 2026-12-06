import { DataSource } from 'typeorm';
export declare class RegistroService {
    private readonly db;
    constructor(db: DataSource);
    registrar(datos: unknown): Promise<{
        id: number;
        nombre: string;
        apellido: string;
        email: string;
        rol: string;
    }>;
}
