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

  async consultar(barbero: Perfil, fecha: unknown = fechaYHoraLocal().slice(0, 10), slug?: string) {
    if (slug === undefined && barbero.rol !== 'barbero') {
      throw new ForbiddenException('Solo un barbero puede consultar su agenda.');
    }

    validarFecha(fecha);

    let local: { id: number; slug: string } | undefined;

    if (slug !== undefined) {
      [local] = await this.db.query<{ id: number; slug: string }[]>(`
        SELECT b.id, b.slug FROM barberias b
        JOIN miembros_barberia m ON m.barberia_id = b.id
        WHERE b.slug = ? AND m.usuario_id = ?
      `, [slug.toLowerCase(), barbero.id]);

      if (!local) {
        throw new ForbiddenException('Necesitás ser barbero de este local.');
      }
    }

    const citas = await this.db.query<Cita[]>(`
      SELECT r.id AS reservaId, CONCAT(c.nombre, ' ', c.apellido) AS cliente,
             TIME_FORMAT(SEC_TO_TIME(r.inicio_min * 60), '%H:%i') AS inicio,
             TIME_FORMAT(SEC_TO_TIME(r.fin_min * 60), '%H:%i') AS fin
      FROM reservas r JOIN usuarios c ON c.id = r.cliente_id
      WHERE r.barbero_id = ? AND r.fecha = ? AND r.estado = 'confirmada'
        ${local ? 'AND r.barberia_id = ?' : ''}
      ORDER BY r.inicio_min, r.id
    `, local ? [barbero.id, fecha, local.id] : [barbero.id, fecha]);

    return { ...(local && { barberia: local }), barberoId: barbero.id, fecha, citas };
  }
}
