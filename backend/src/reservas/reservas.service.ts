import { BadRequestException, ConflictException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';

import { DisponibilidadService } from '../agenda/disponibilidad.service.js';
import { fechaYHoraLocal } from '../agenda/hora-local.js';
import type { Perfil } from '../auth/sesion.service.js';

export interface ReservaPropia {
  id: number;
  barberoId: number;
  clienteId: number;
  barbero: string;
  barberiaId: number | null;
  fecha: string;
  inicio: string;
  fin: string;
  estado: 'confirmada' | 'cancelada';
}

function minutos(hora: string): number {
  const [horas, minutos] = hora.split(':').map(Number);

  return horas * 60 + minutos;
}

@Injectable()
export class ReservasService {

  constructor(
    @InjectDataSource() private readonly db: DataSource,
    @Inject(DisponibilidadService) private readonly agenda: DisponibilidadService,
  ) {}

  async listarPropias(cliente: Perfil) {
    return this.db.query<ReservaPropia[]>(`
      SELECT r.id, r.barberia_id AS barberiaId, r.barbero_id AS barberoId, r.cliente_id AS clienteId,
             CONCAT(b.nombre, ' ', b.apellido) AS barbero,
             DATE_FORMAT(r.fecha, '%Y-%m-%d') AS fecha,
             TIME_FORMAT(SEC_TO_TIME(r.inicio_min * 60), '%H:%i') AS inicio,
             TIME_FORMAT(SEC_TO_TIME(r.fin_min * 60), '%H:%i') AS fin, r.estado
      FROM reservas r JOIN usuarios b ON b.id = r.barbero_id
      WHERE r.cliente_id = ?
      ORDER BY r.fecha DESC, r.inicio_min DESC, r.id DESC
    `, [cliente.id]);
  }

  async cancelar(cliente: Perfil, id: string) {
    if (!/^[1-9]\d*$/.test(id) || Number(id) > 4294967295) {
      throw new BadRequestException('Identificador de reserva inválido.');
    }

    return this.db.transaction(async manager => {
      const [reserva] = await manager.query<Pick<ReservaPropia, 'estado' | 'fecha' | 'inicio'>[]>(`
        SELECT estado, DATE_FORMAT(fecha, '%Y-%m-%d') AS fecha,
               TIME_FORMAT(SEC_TO_TIME(inicio_min * 60), '%H:%i') AS inicio
        FROM reservas WHERE id = ? AND cliente_id = ? FOR UPDATE
      `, [Number(id), cliente.id]);

      if (!reserva) {
        throw new NotFoundException('Reserva no encontrada.');
      }

      if (reserva.estado === 'confirmada') {
        if (`${reserva.fecha} ${reserva.inicio}` <= fechaYHoraLocal()) {
          throw new ConflictException('El turno ya comenzó.');
        }

        await manager.query("UPDATE reservas SET estado = 'cancelada' WHERE id = ? AND cliente_id = ?", [Number(id), cliente.id]);
      }

      return { id: Number(id), estado: 'cancelada' };
    });
  }

  async confirmar(cliente: Perfil, datos: unknown, slug?: string) {
    if (!datos || typeof datos !== 'object' || !('barberoId' in datos) || !('fecha' in datos) || !('inicio' in datos)
      || typeof datos.barberoId !== 'number' || !Number.isInteger(datos.barberoId)
      || datos.barberoId < 1 || datos.barberoId > 4294967295
      || typeof datos.fecha !== 'string' || typeof datos.inicio !== 'string'
      || !/^([01]\d|2[0-3]):[0-5]\d$/.test(datos.inicio)) {
      throw new BadRequestException('Enviá barberoId, fecha e inicio (HH:mm).');
    }

    const { barberoId, fecha, inicio } = datos;

    return this.db.transaction('READ COMMITTED', async manager => {
      // Todas las confirmaciones de un barbero toman este bloqueo antes de leer la agenda.
      const filas = await manager.query(
        "SELECT id FROM usuarios WHERE id = ? AND rol = 'barbero' AND activo = 1 FOR UPDATE",
        [barberoId],
      );

      if (!filas.length) {
        throw new NotFoundException('Barbero no disponible.');
      }

      const disponibilidad = await this.agenda.consultar( String(barberoId), fecha, manager, slug );
      const turno = disponibilidad.turnos.find(bloque => bloque.inicio === inicio);

      if (!turno) {
        throw new ConflictException('El turno ya no está disponible.');
      }

      let barberiaId: number | null = null;

      if (slug !== undefined) {
        const [local] = await manager.query<{ id: number }[]>(
          'SELECT id FROM barberias WHERE slug = ?', [slug.toLowerCase()],
        );

        if (!local) {
          throw new NotFoundException('Barbería no encontrada.');
        }

        barberiaId = local.id;
      }

      const resultado = await manager.query(
        'INSERT INTO reservas (barbero_id, cliente_id, fecha, inicio_min, fin_min, barberia_id) VALUES (?, ?, ?, ?, ?, ?)',
        [barberoId, cliente.id, fecha, minutos(inicio), minutos(turno.fin), barberiaId],
      );

      return { ...(barberiaId === null ? {} : { barberiaId }), id: resultado.insertId as number, barberoId, clienteId: cliente.id, fecha, ...turno, estado: 'confirmada' };
    });
  }
}
