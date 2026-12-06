import { DataSource } from 'typeorm';
export interface Perfil {
    id: number;
    nombre: string;
    apellido: string;
    email: string;
    rol: 'cliente' | 'barbero';
}
export declare class SesionService {
    private readonly db;
    constructor(db: DataSource);
    iniciar(datos: unknown): Promise<{
        access_token: string;
        token_type: string;
        expires_in: number;
    }>;
    perfil(autorizacion?: string): Promise<Perfil>;
}
