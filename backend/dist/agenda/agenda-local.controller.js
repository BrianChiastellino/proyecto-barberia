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
import { BadRequestException, Body, Controller, Delete, Get, HttpCode, Headers, Inject, Param, Put, Query } from '@nestjs/common';
import { SesionService } from '../auth/sesion.service.js';
import { DisponibilidadService } from './disponibilidad.service.js';
import { HorariosService } from './horarios.service.js';
let AgendaLocalController = class AgendaLocalController {
    sesiones;
    horarios;
    disponibilidad;
    constructor(sesiones, horarios, disponibilidad) {
        this.sesiones = sesiones;
        this.horarios = horarios;
        this.disponibilidad = disponibilidad;
    }
    async guardar(token, slug, dia, datos) {
        const perfil = await this.sesiones.perfil(token);
        if (datos === undefined)
            throw new BadRequestException('Indicá la jornada.');
        return this.horarios.guardarEnLocal(slug, perfil, dia, datos);
    }
    async listar(slug, token) {
        return this.horarios.listarEnLocal(slug, await this.sesiones.perfil(token));
    }
    async quitar(slug, dia, token) {
        await this.horarios.guardarEnLocal(slug, await this.sesiones.perfil(token), dia, undefined);
    }
    consultar(slug, id, fecha) {
        return this.disponibilidad.consultarEnLocal(slug, id, fecha);
    }
};
__decorate([
    Put('barberias/:slug/me/horarios/:dia'),
    __param(0, Headers('authorization')),
    __param(1, Param('slug')),
    __param(2, Param('dia')),
    __param(3, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, String, Object]),
    __metadata("design:returntype", Promise)
], AgendaLocalController.prototype, "guardar", null);
__decorate([
    Get('barberias/:slug/me/horarios'),
    __param(0, Param('slug')),
    __param(1, Headers('authorization')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], AgendaLocalController.prototype, "listar", null);
__decorate([
    Delete('barberias/:slug/me/horarios/:dia'),
    HttpCode(204),
    __param(0, Param('slug')),
    __param(1, Param('dia')),
    __param(2, Headers('authorization')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", Promise)
], AgendaLocalController.prototype, "quitar", null);
__decorate([
    Get('b/:slug/barberos/:id/disponibilidad'),
    __param(0, Param('slug')),
    __param(1, Param('id')),
    __param(2, Query('fecha')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Object]),
    __metadata("design:returntype", void 0)
], AgendaLocalController.prototype, "consultar", null);
AgendaLocalController = __decorate([
    Controller(),
    __param(0, Inject(SesionService)),
    __param(1, Inject(HorariosService)),
    __param(2, Inject(DisponibilidadService)),
    __metadata("design:paramtypes", [SesionService,
        HorariosService,
        DisponibilidadService])
], AgendaLocalController);
export { AgendaLocalController };
//# sourceMappingURL=agenda-local.controller.js.map