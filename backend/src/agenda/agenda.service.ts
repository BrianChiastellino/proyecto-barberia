import { ForbiddenException, Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';

import type { Perfil } from '../auth/sesion.service.js';
import { validarFecha } from './fecha.js';
import { fechaYHoraLocal } from './hora-local.js';

export interface Cita {
  reservaId: number;
  inicio: string;
  fin: string;
  cliente: string;
}

@Injectable()
export class AgendaService {

  constructor(@InjectDataSource() private readonly db: DataSource) {}

  async consultar(barbero: Perfil, fecha: unknown = fechaYHoraLocal().slice(0, 10)) {
    if (barbero.rol !== 'barbero') {
      throw new ForbiddenException('Solo un barbero puede consultar su agenda.');
    }

    validarFecha(fecha);

    const citas = await this.db.query<Cita[]>(`
      SELECT r.id AS reservaId, CONCAT(c.nombre, ' ', c.apellido) AS cliente,
             TIME_FORMAT(SEC_TO_TIME(r.inicio_min * 60), '%H:%i') AS inicio,
             TIME_FORMAT(SEC_TO_TIME(r.fin_min * 60), '%H:%i') AS fin
      FROM reservas r JOIN usuarios c ON c.id = r.cliente_id
      WHERE r.barbero_id = ? AND r.fecha = ? AND r.estado = 'confirmada'
      ORDER BY r.inicio_min, r.id
    `, [barbero.id, fecha]);

    return { barberoId: barbero.id, fecha, citas };
  }
}
