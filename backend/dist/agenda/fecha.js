import { BadRequestException } from '@nestjs/common';
export function validarFecha(fecha) {
    if (typeof fecha !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(fecha)) {
        throw new BadRequestException('Indicá una fecha en formato AAAA-MM-DD.');
    }
    const dia = new Date(fecha + 'T00:00:00Z');
    if (!Number.isFinite(dia.getTime()) || dia.toISOString().slice(0, 10) !== fecha) {
        throw new BadRequestException('La fecha indicada no existe.');
    }
}
//# sourceMappingURL=fecha.js.map