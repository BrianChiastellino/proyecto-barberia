import { SesionService } from '../auth/sesion.service.js';
import { BarberiasService } from './barberias.service.js';
export declare class BarberiasController {
    private readonly sesiones;
    private readonly barberias;
    constructor(sesiones: SesionService, barberias: BarberiasService);
    crear(token: string | undefined, datos: unknown): Promise<{
        id: number;
        nombre: string;
        slug: string;
        enlace: string;
        rol: string;
    }>;
}
export declare class FichaController {
    private readonly barberias;
    constructor(barberias: BarberiasService);
    directorio(): Promise<import("./barberias.service.js").FichaBarberia[]>;
    ficha(slug: string): Promise<import("./barberias.service.js").FichaBarberia>;
    listarBarberos(slug: string): Promise<import("./barberias.service.js").BarberoPublico[]>;
}
