import { DataSource } from 'typeorm';
export interface FichaBarberia {
    id: number;
    nombre: string;
    slug: string;
}
export interface BarberoPublico {
    id: number;
    nombre: string;
    apellido: string;
}
export declare class BarberiasService {
    private readonly db;
    constructor(db: DataSource);
    crear(usuarioId: number, datos: unknown): Promise<{
        id: number;
        nombre: string;
        slug: string;
        enlace: string;
        rol: string;
    }>;
    directorio(): Promise<FichaBarberia[]>;
    ficha(slug: string): Promise<FichaBarberia>;
    listarBarberos(slug: string): Promise<BarberoPublico[]>;
}
