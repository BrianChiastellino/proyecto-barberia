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
import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { calcularDisponibilidad } from './calcular-disponibilidad.js';
import { validarFecha } from './fecha.js';
import { fechaYHoraLocal } from './hora-local.js';
function hora(minutos) {
    return [Math.floor(minutos / 60), minutos % 60].map(n => String(n).padStart(2, '0')).join(':');
}
let DisponibilidadService = class DisponibilidadService {
    db;
    constructor(db) {
        this.db = db;
    }
    consultarEnLocal(slug, barberoId, fecha) {
        return this.consultar(barberoId, fecha, this.db, slug);
    }
    async consultar(id, fecha, conexion = this.db, slug) {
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
        const filas = await conexion.query(`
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
        const respuesta = { barberoId, fecha, turnos: [] };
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
};
DisponibilidadService = __decorate([
    Injectable(),
    __param(0, InjectDataSource()),
    __metadata("design:paramtypes", [DataSource])
], DisponibilidadService);
export { DisponibilidadService };
//# sourceMappingURL=disponibilidad.service.js.map