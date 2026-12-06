import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';

import { calcularDisponibilidad } from './calcular-disponibilidad.js';

interface FilaAgenda {
  inicio: number | null;
  fin: number | null;
  duracion: 15 | 30 | 45 | 60 | null;
  reservaInicio: number | null;
  reservaFin: number | null;
}

const reloj = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Europe/Madrid', year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
});

function hora(minutos: number): string {
  return [Math.floor(minutos / 60), minutos % 60].map(n => String(n).padStart(2, '0')).join(':');
}

@Injectable()
export class DisponibilidadService {

  constructor(@InjectDataSource() private readonly db: DataSource) {}

  async consultar(id: string, fecha: unknown, conexion: Pick<DataSource, 'query'> = this.db) {
    const barberoId = Number(id);

    if (!/^[1-9]\d*$/.test(id) || barberoId > 4294967295) {
      throw new BadRequestException('Identificador de barbero inválido.');
    }

    if (typeof fecha !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(fecha)) {
      throw new BadRequestException('Indicá una fecha en formato AAAA-MM-DD.');
    }

    const dia = new Date(fecha + 'T00:00:00Z');

    if (!Number.isFinite(dia.getTime()) || dia.toISOString().slice(0, 10) !== fecha) {
      throw new BadRequestException('La fecha indicada no existe.');
    }

    const [hoy, ahora] = reloj.format(new Date()).split(' ');

    if (fecha < hoy) {
      throw new BadRequestException('Elegí hoy o una fecha futura.');
    }

    const filas = await conexion.query<FilaAgenda[]>(`
      SELECT h.inicio_min AS inicio, h.fin_min AS fin, h.duracion_min AS duracion,
             r.inicio_min AS reservaInicio, r.fin_min AS reservaFin
      FROM usuarios u
      LEFT JOIN horarios_barberos h ON h.barbero_id = u.id AND h.dia_semana = ?
      LEFT JOIN reservas r ON r.barbero_id = u.id AND r.fecha = ? AND r.estado = 'confirmada'
      WHERE u.id = ? AND u.rol = 'barbero' AND u.activo = 1
    `, [dia.getUTCDay() || 7, fecha, barberoId]);

    const jornada = filas[0];

    if (!jornada) {
      throw new NotFoundException('Barbero no disponible.');
    }

    const respuesta = { barberoId, fecha, turnos: [] as { inicio: string; fin: string }[] };

    if (jornada.inicio === null || jornada.fin === null || jornada.duracion === null) {
      return respuesta;
    }

    const reservas = filas.flatMap(fila => fila.reservaInicio === null || fila.reservaFin === null
      ? [] : [{ inicio: fila.reservaInicio, fin: fila.reservaFin }]);

    respuesta.turnos = calcularDisponibilidad({ inicio: jornada.inicio, fin: jornada.fin }, jornada.duracion, reservas)
      .map(bloque => ({ inicio: hora(bloque.inicio), fin: hora(bloque.fin) }))
      .filter(bloque => fecha !== hoy || bloque.inicio > ahora);

    return respuesta;
  }
}
