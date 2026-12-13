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
import { BadRequestException, ConflictException, ForbiddenException, Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { fechaYHoraLocal } from './hora-local.js';
import { leerJornada, minutos } from './jornada.js';
function exigirBarbero(perfil) {
    if (perfil.rol !== 'barbero') {
        throw new ForbiddenException('Solo un barbero puede gestionar sus horarios.');
    }
}
let HorariosService = class HorariosService {
    db;
    constructor(db) {
        this.db = db;
    }
    async listarEnLocal(slug, perfil) {
        const [miembro] = await this.db.query(`
      SELECT b.id FROM barberias b JOIN miembros_barberia m ON m.barberia_id = b.id
      WHERE b.slug = ? AND m.usuario_id = ?
    `, [slug, perfil.id]);
        if (!miembro)
            throw new ForbiddenException('Necesitás pertenecer al local.');
        return this.db.query(`
      SELECT dia_semana AS dia, TIME_FORMAT(SEC_TO_TIME(inicio_min * 60), '%H:%i') AS inicio,
             TIME_FORMAT(SEC_TO_TIME(fin_min * 60), '%H:%i') AS fin, duracion_min AS duracion
      FROM horarios_barberia WHERE barberia_id = ? AND barbero_id = ? ORDER BY dia_semana
    `, [miembro.id, perfil.id]);
    }
    async guardarEnLocal(slug, perfil, diaTexto, datos) {
        if (!/^[1-7]$/.test(diaTexto)) {
            throw new BadRequestException('El día debe estar entre 1 y 7.');
        }
        const dia = Number(diaTexto);
        const jornada = datos === undefined ? null : leerJornada(dia, datos);
        const inicio = jornada && minutos(jornada.inicio);
        const fin = jornada && minutos(jornada.fin);
        return this.db.transaction('READ COMMITTED', async (manager) => {
            await manager.query('SELECT id FROM usuarios WHERE id = ? FOR UPDATE', [perfil.id]);
            const [miembro] = await manager.query(`
        SELECT m.barberia_id AS localId FROM miembros_barberia m
        JOIN barberias b ON b.id = m.barberia_id
        WHERE b.slug = ? AND m.usuario_id = ?
      `, [slug.toLowerCase(), perfil.id]);
            if (!miembro) {
                throw new ForbiddenException('Necesitás ser barbero de este local.');
            }
            const [hoy, hora] = fechaYHoraLocal().split(' ');
            const citas = await manager.query(`
        SELECT id FROM reservas WHERE barberia_id = ? AND barbero_id = ?
          AND estado = 'confirmada' AND WEEKDAY(fecha) + 1 = ?
          AND (fecha > ? OR (fecha = ? AND fin_min > ?))
          AND (? IS NULL OR inicio_min < ? OR fin_min > ?) LIMIT 1
      `, [miembro.localId, perfil.id, dia, hoy, hoy, minutos(hora), inicio, inicio, fin]);
            if (citas.length) {
                throw new ConflictException('El cambio dejaría una cita confirmada fuera de la jornada.');
            }
            if (!jornada) {
                await manager.query('DELETE FROM horarios_barberia WHERE barberia_id = ? AND barbero_id = ? AND dia_semana = ?', [miembro.localId, perfil.id, dia]);
                return;
            }
            const ocupados = await manager.query(`
        SELECT 1 FROM horarios_barberia
        WHERE barbero_id = ? AND dia_semana = ? AND barberia_id <> ?
          AND inicio_min < ? AND fin_min > ? LIMIT 1
      `, [perfil.id, jornada.dia, miembro.localId, fin, inicio]);
            if (ocupados.length) {
                throw new ConflictException('Ya tenés una jornada en otro local a esa hora.');
            }
            await manager.query(`
        INSERT INTO horarios_barberia (barberia_id, barbero_id, dia_semana, inicio_min, fin_min, duracion_min)
        VALUES (?, ?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE inicio_min = ?, fin_min = ?, duracion_min = ?
      `, [miembro.localId, perfil.id, jornada.dia, inicio, fin, jornada.duracion, inicio, fin, jornada.duracion]);
            await manager.query("UPDATE usuarios SET rol = 'barbero' WHERE id = ? AND rol = 'cliente'", [perfil.id]);
            return { barberoId: perfil.id, ...jornada };
        });
    }
    async listar(perfil) {
        exigirBarbero(perfil);
        return this.db.query(`
      SELECT dia_semana AS dia, TIME_FORMAT(SEC_TO_TIME(inicio_min * 60), '%H:%i') AS inicio,
             TIME_FORMAT(SEC_TO_TIME(fin_min * 60), '%H:%i') AS fin, duracion_min AS duracion
      FROM horarios_barberos WHERE barbero_id = ? ORDER BY dia_semana
    `, [perfil.id]);
    }
    async cambiar(perfil, diaTexto, cambio) {
        exigirBarbero(perfil);
        if (!/^[1-7]$/.test(diaTexto)) {
            throw new BadRequestException('El día debe estar entre 1 (lunes) y 7 (domingo).');
        }
        const dia = Number(diaTexto);
        const jornada = cambio && leerJornada(dia, cambio.datos);
        const inicio = jornada ? minutos(jornada.inicio) : null;
        const fin = jornada ? minutos(jornada.fin) : null;
        return this.db.transaction('READ COMMITTED', async (manager) => {
            await manager.query('SELECT id FROM usuarios WHERE id = ? FOR UPDATE', [perfil.id]);
            const [hoy, hora] = fechaYHoraLocal().split(' ');
            const conflicto = await manager.query(`
        SELECT id FROM reservas
        WHERE barberia_id IS NULL AND barbero_id = ? AND estado = 'confirmada' AND WEEKDAY(fecha) + 1 = ?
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
};
HorariosService = __decorate([
    Injectable(),
    __param(0, InjectDataSource()),
    __metadata("design:paramtypes", [DataSource])
], HorariosService);
export { HorariosService };
//# sourceMappingURL=horarios.service.js.map