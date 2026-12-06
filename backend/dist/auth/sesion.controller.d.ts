import { SesionService } from './sesion.service.js';
export declare class SesionController {
    private readonly sesiones;
    constructor(sesiones: SesionService);
    iniciar(datos: unknown): Promise<{
        access_token: string;
        token_type: string;
        expires_in: number;
    }>;
    perfil(autorizacion?: string): Promise<import("./sesion.service.js").Perfil>;
}
