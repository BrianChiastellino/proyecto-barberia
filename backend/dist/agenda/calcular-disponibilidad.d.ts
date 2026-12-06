export interface Bloque {
    inicio: number;
    fin: number;
}
export declare function calcularDisponibilidad(jornada: Bloque, duracion: 15 | 30 | 45 | 60, reservas: readonly Bloque[]): Bloque[];
