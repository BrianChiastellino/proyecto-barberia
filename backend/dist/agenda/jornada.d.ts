export interface Jornada {
    dia: number;
    inicio: string;
    fin: string;
    duracion: number;
}
export declare function minutos(hora: string): number;
export declare function leerJornada(dia: number, datos: unknown): Jornada;
