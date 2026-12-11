import { SesionService } from '../auth/sesion.service.js';
import { EquipoService } from './equipo.service.js';
export declare class EquipoController {
    private readonly sesiones;
    private readonly equipo;
    constructor(sesiones: SesionService, equipo: EquipoService);
    invitar(token: string | undefined, slug: string, email: unknown): Promise<{
        barberiaId: number;
        email: string;
        codigo: string;
        validezHoras: number;
    }>;
    aceptar(token: string | undefined, slug: string, codigo: unknown): Promise<{
        barberiaId: number;
        usuarioId: number;
        rol: string;
    }>;
    listar(token: string | undefined, slug: string): Promise<{
        usuarioId: number;
        nombre: string;
        apellido: string;
        rol: string;
    }[]>;
}
