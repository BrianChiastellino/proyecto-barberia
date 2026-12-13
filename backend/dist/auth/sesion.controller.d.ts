import { SesionService } from './sesion.service.js';
export declare class SesionController {
    private readonly sesiones;
    constructor(sesiones: SesionService);
    iniciar(datos: unknown): Promise<{
        rol: "cliente" | "barbero";
        barberias: import("./sesion.service.js").Membresia[];
        access_token: string;
        token_type: string;
        expires_in: number;
    }>;
    cerrar(token?: string): Promise<void>;
    perfil(autorizacion?: string): Promise<{
        rol: "cliente" | "barbero";
        barberias: import("./sesion.service.js").Membresia[];
        id: number;
        nombre: string;
        apellido: string;
        email: string;
    }>;
}
