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
import { ForbiddenException, Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { validarFecha } from './fecha.js';
import { fechaYHoraLocal } from './hora-local.js';
let AgendaService = class AgendaService {
    db;
    constructor(db) {
        this.db = db;
    }
    async consultar(barbero, fecha = fechaYHoraLocal().slice(0, 10)) {
        if (barbero.rol !== 'barbero') {
            throw new ForbiddenException('Solo un barbero puede consultar su agenda.');
        }
        validarFecha(fecha);
        const citas = await this.db.query(`
      SELECT r.id AS reservaId, CONCAT(c.nombre, ' ', c.apellido) AS cliente,
             TIME_FORMAT(SEC_TO_TIME(r.inicio_min * 60), '%H:%i') AS inicio,
             TIME_FORMAT(SEC_TO_TIME(r.fin_min * 60), '%H:%i') AS fin
      FROM reservas r JOIN usuarios c ON c.id = r.cliente_id
      WHERE r.barbero_id = ? AND r.fecha = ? AND r.estado = 'confirmada'
      ORDER BY r.inicio_min, r.id
    `, [barbero.id, fecha]);
        return { barberoId: barbero.id, fecha, citas };
    }
};
AgendaService = __decorate([
    Injectable(),
    __param(0, InjectDataSource()),
    __metadata("design:paramtypes", [DataSource])
], AgendaService);
export { AgendaService };
//# sourceMappingURL=agenda.service.js.map