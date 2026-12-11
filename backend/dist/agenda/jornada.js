import { BadRequestException } from '@nestjs/common';
export function minutos(hora) {
    const [h, m] = hora.split(':').map(Number);
    return h * 60 + m;
}
export function leerJornada(dia, datos) {
    if (!datos || typeof datos !== 'object' || !('inicio' in datos) || !('fin' in datos) || !('duracion' in datos)) {
        throw new BadRequestException('Enviá inicio, fin y duracion.');
    }
    const { inicio, fin, duracion } = datos;
    const formato = /^([01]\d|2[0-3]):[0-5]\d$/;
    if (typeof inicio !== 'string' || !formato.test(inicio)
        || typeof fin !== 'string' || (!formato.test(fin) && fin !== '24:00')
        || typeof duracion !== 'number' || ![15, 30, 45, 60].includes(duracion)
        || minutos(fin) - minutos(inicio) < duracion) {
        throw new BadRequestException('Indicá un intervalo válido con al menos un turno de 15, 30, 45 o 60 minutos.');
    }
    return { dia, inicio, fin, duracion };
}
//# sourceMappingURL=jornada.js.map