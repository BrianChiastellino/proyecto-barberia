import { DataSource } from 'typeorm';
import type { Perfil } from '../auth/sesion.service.js';
export declare class EquipoService {
    private readonly db;
    constructor(db: DataSource);
    invitar(slug: string, propietario: Perfil, valor: unknown): Promise<{
        barberiaId: number;
        email: string;
        codigo: string;
        validezHoras: number;
    }>;
    aceptar(slug: string, usuario: Perfil, codigo: unknown): Promise<{
        barberiaId: number;
        usuarioId: number;
        rol: string;
    }>;
    listar(slug: string, propietario: Perfil): Promise<{
        usuarioId: number;
        nombre: string;
        apellido: string;
        rol: string;
    }[]>;
}
