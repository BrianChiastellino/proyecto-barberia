import { BadRequestException, ConflictException, ForbiddenException, Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';

import type { Perfil } from '../auth/sesion.service.js';
import { fechaYHoraLocal } from './hora-local.js';

export interface Jornada {
  dia: number;
  inicio: string;
  fin: string;
  duracion: number;
}

function minutos(hora: string): number {
  const [h, m] = hora.split(':').map(Number);

  return h * 60 + m;
}

function leerJornada(dia: number, datos: unknown): Jornada {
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

function exigirBarbero(perfil: Perfil) {
  if (perfil.rol !== 'barbero') {
    throw new ForbiddenException('Solo un barbero puede gestionar sus horarios.');
  }
}

@Injectable()
export class HorariosService {

  constructor(@InjectDataSource() private readonly db: DataSource) {}

  async listar(perfil: Perfil) {
    exigirBarbero(perfil);

    return this.db.query<Jornada[]>(`
      SELECT dia_semana AS dia, TIME_FORMAT(SEC_TO_TIME(inicio_min * 60), '%H:%i') AS inicio,
             TIME_FORMAT(SEC_TO_TIME(fin_min * 60), '%H:%i') AS fin, duracion_min AS duracion
      FROM horarios_barberos WHERE barbero_id = ? ORDER BY dia_semana
    `, [perfil.id]);
  }

  async cambiar(perfil: Perfil, diaTexto: string, cambio: { datos: unknown } | null) {
    exigirBarbero(perfil);

    if (!/^[1-7]$/.test(diaTexto)) {
      throw new BadRequestException('El día debe estar entre 1 (lunes) y 7 (domingo).');
    }

    const dia = Number(diaTexto);
    const jornada = cambio && leerJornada(dia, cambio.datos);
    const inicio = jornada ? minutos(jornada.inicio) : null;
    const fin = jornada ? minutos(jornada.fin) : null;

    return this.db.transaction('READ COMMITTED', async manager => {
      // Confirmar una reserva toma el mismo bloqueo antes de consultar la jornada.
      await manager.query('SELECT id FROM usuarios WHERE id = ? FOR UPDATE', [perfil.id]);

      const [hoy, hora] = fechaYHoraLocal().split(' ');
      const conflicto = await manager.query(`
        SELECT id FROM reservas
        WHERE barbero_id = ? AND estado = 'confirmada' AND WEEKDAY(fecha) + 1 = ?
          AND (fecha > ? OR (fecha = ? AND fin_min > ?))
          AND (? IS NULL OR inicio_min < ? OR fin_min > ?)
        LIMIT 1
      `, [perfil.id, dia, hoy, hoy, minutos(hora), inicio, inicio, fin]);

      if (conflicto.length) {
        throw new ConflictException('El cambio dejaría una cita confirmada fuera de la jornada.');
      }

      if (!jornada) {
        await manager.query('DELETE FROM horarios_barberos WHERE barbero_id = ? AND dia_semana = ?', [perfil.id, dia]);
        return;
      }

      await manager.query(`
        INSERT INTO horarios_barberos (barbero_id, dia_semana, inicio_min, fin_min, duracion_min)
        VALUES (?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE inicio_min = ?, fin_min = ?, duracion_min = ?
      `, [perfil.id, dia, inicio, fin, jornada.duracion, inicio, fin, jornada.duracion]);

      return jornada;
    });
  }
}
