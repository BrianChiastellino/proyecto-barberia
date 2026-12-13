import { DataSource } from 'typeorm';
export interface Perfil {
    id: number;
    nombre: string;
    apellido: string;
    email: string;
    rol: 'cliente' | 'barbero';
}
export interface Membresia {
    slug: string;
    rol: 'barbero' | 'propietario';
}
export declare class SesionService {
    private readonly db;
    constructor(db: DataSource);
    iniciar(datos: unknown): Promise<{
        rol: "cliente" | "barbero";
        barberias: Membresia[];
        access_token: string;
        token_type: string;
        expires_in: number;
    }>;
    private rolesVisibles;
    cerrar(autorizacion?: string): Promise<void>;
    miPerfil(autorizacion?: string): Promise<{
        rol: "cliente" | "barbero";
        barberias: Membresia[];
        id: number;
        nombre: string;
        apellido: string;
        email: string;
    }>;
    perfil(autorizacion?: string): Promise<Perfil>;
}
