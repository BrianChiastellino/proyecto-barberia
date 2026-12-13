import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';

import { calcularDisponibilidad } from './calcular-disponibilidad.js';

import { validarFecha } from './fecha.js';
import { fechaYHoraLocal } from './hora-local.js';

interface FilaAgenda {
  inicio: number | null;
  fin: number | null;
  duracion: 15 | 30 | 45 | 60 | null;
  reservaInicio: number | null;
  reservaFin: number | null;
}

function hora(minutos: number): string {
  return [Math.floor(minutos / 60), minutos % 60].map(n => String(n).padStart(2, '0')).join(':');
}

@Injectable()
export class DisponibilidadService {

  constructor(@InjectDataSource() private readonly db: DataSource) {}

  consultarEnLocal(slug: string, barberoId: string, fecha: unknown) {
    return this.consultar( barberoId, fecha, this.db, slug );
  }

  async consultar(id: string, fecha: unknown, conexion: Pick<DataSource, 'query'> = this.db, slug?: string) {
    const barberoId = Number(id);

    if (!/^[1-9]\d*$/.test(id) || barberoId > 4294967295) {
      throw new BadRequestException('Identificador de barbero inválido.');
    }

    validarFecha(fecha);

    const [hoy, ahora] = fechaYHoraLocal().split(' ');

    if (fecha < hoy) {
      throw new BadRequestException('Elegí hoy o una fecha futura.');
    }

    const dia = new Date(fecha + 'T00:00:00Z').getUTCDay() || 7;
    const origen = slug === undefined
      ? `FROM usuarios u
         LEFT JOIN horarios_barberos h ON h.barbero_id = u.id AND h.dia_semana = ?`
      : `FROM usuarios u
         JOIN miembros_barberia m ON m.usuario_id = u.id AND (m.rol = 'barbero' OR EXISTS
           (SELECT 1 FROM horarios_barberia j WHERE j.barberia_id = m.barberia_id AND j.barbero_id = u.id))
         JOIN barberias b ON b.id = m.barberia_id AND b.slug = ?
         LEFT JOIN horarios_barberia h ON h.barberia_id = b.id AND h.barbero_id = u.id AND h.dia_semana = ?`;

    const parametros = slug === undefined ? [dia, fecha, barberoId] : [slug.toLowerCase(), dia, fecha, barberoId];
    const filas = await conexion.query<FilaAgenda[]>(`
      SELECT h.inicio_min AS inicio, h.fin_min AS fin, h.duracion_min AS duracion,
             r.inicio_min AS reservaInicio, r.fin_min AS reservaFin
      ${origen}
      LEFT JOIN reservas r ON r.barbero_id = u.id AND r.fecha = ? AND r.estado = 'confirmada'
      WHERE u.id = ? AND u.activo = 1 ${slug === undefined ? "AND u.rol = 'barbero'" : ''}
    `, parametros);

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
