import { RegistroService } from './registro.service.js';
export declare class RegistroController {
    private readonly registro;
    constructor(registro: RegistroService);
    registrar(datos: unknown): Promise<{
        id: number;
        nombre: string;
        apellido: string;
        email: string;
        rol: string;
    }>;
}
