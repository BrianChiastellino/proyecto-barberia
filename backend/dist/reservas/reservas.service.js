var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
import { BadRequestException, ConflictException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { DisponibilidadService } from '../agenda/disponibilidad.service.js';
import { fechaYHoraLocal } from '../agenda/hora-local.js';
function minutos(hora) {
    const [horas, minutos] = hora.split(':').map(Number);
    return horas * 60 + minutos;
}
let ReservasService = class ReservasService {
    db;
    agenda;
    constructor(db, agenda) {
        this.db = db;
        this.agenda = agenda;
    }
    async listarPropias(cliente) {
        return this.db.query(`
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
    async cancelar(cliente, id) {
        if (!/^[1-9]\d*$/.test(id) || Number(id) > 4294967295) {
            throw new BadRequestException('Identificador de reserva inválido.');
        }
        return this.db.transaction(async (manager) => {
            const [reserva] = await manager.query(`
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
    async confirmar(cliente, datos, slug) {
        if (!datos || typeof datos !== 'object' || !('barberoId' in datos) || !('fecha' in datos) || !('inicio' in datos)
            || typeof datos.barberoId !== 'number' || !Number.isInteger(datos.barberoId)
            || datos.barberoId < 1 || datos.barberoId > 4294967295
            || typeof datos.fecha !== 'string' || typeof datos.inicio !== 'string'
            || !/^([01]\d|2[0-3]):[0-5]\d$/.test(datos.inicio)) {
            throw new BadRequestException('Enviá barberoId, fecha e inicio (HH:mm).');
        }
        const { barberoId, fecha, inicio } = datos;
        return this.db.transaction('READ COMMITTED', async (manager) => {
            const filas = await manager.query("SELECT id FROM usuarios WHERE id = ? AND rol = 'barbero' AND activo = 1 FOR UPDATE", [barberoId]);
            if (!filas.length) {
                throw new NotFoundException('Barbero no disponible.');
            }
            const disponibilidad = await this.agenda.consultar(String(barberoId), fecha, manager, slug);
            const turno = disponibilidad.turnos.find(bloque => bloque.inicio === inicio);
            if (!turno) {
                throw new ConflictException('El turno ya no está disponible.');
            }
            let barberiaId = null;
            if (slug !== undefined) {
                const [local] = await manager.query('SELECT id FROM barberias WHERE slug = ?', [slug.toLowerCase()]);
                if (!local) {
                    throw new NotFoundException('Barbería no encontrada.');
                }
                barberiaId = local.id;
            }
            const resultado = await manager.query('INSERT INTO reservas (barbero_id, cliente_id, fecha, inicio_min, fin_min, barberia_id) VALUES (?, ?, ?, ?, ?, ?)', [barberoId, cliente.id, fecha, minutos(inicio), minutos(turno.fin), barberiaId]);
            return { ...(barberiaId === null ? {} : { barberiaId }), id: resultado.insertId, barberoId, clienteId: cliente.id, fecha, ...turno, estado: 'confirmada' };
        });
    }
};
ReservasService = __decorate([
    Injectable(),
    __param(0, InjectDataSource()),
    __param(1, Inject(DisponibilidadService)),
    __metadata("design:paramtypes", [DataSource,
        DisponibilidadService])
], ReservasService);
export { ReservasService };
//# sourceMappingURL=reservas.service.js.map