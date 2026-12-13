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
import { Controller, Get, Header, Headers, Inject, Param, Query } from '@nestjs/common';
import { SesionService } from '../auth/sesion.service.js';
import { AgendaService } from './agenda.service.js';
let AgendaController = class AgendaController {
    sesiones;
    agenda;
    constructor(sesiones, agenda) {
        this.sesiones = sesiones;
        this.agenda = agenda;
    }
    async consultarEnLocal(slug, autorizacion, fecha) {
        const barbero = await this.sesiones.perfil(autorizacion);
        return this.agenda.consultar(barbero, fecha, slug);
    }
    async consultar(autorizacion, fecha) {
        const barbero = await this.sesiones.perfil(autorizacion);
        return this.agenda.consultar(barbero, fecha);
    }
};
__decorate([
    Get('barberias/:slug/me/agenda'),
    Header('Cache-Control', 'no-store'),
    __param(0, Param('slug')),
    __param(1, Headers('authorization')),
    __param(2, Query('fecha')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], AgendaController.prototype, "consultarEnLocal", null);
__decorate([
    Get('barberos/me/agenda'),
    Header('Cache-Control', 'no-store'),
    __param(0, Headers('authorization')),
    __param(1, Query('fecha')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], AgendaController.prototype, "consultar", null);
AgendaController = __decorate([
    Controller(),
    __param(0, Inject(SesionService)),
    __param(1, Inject(AgendaService)),
    __metadata("design:paramtypes", [SesionService,
        AgendaService])
], AgendaController);
export { AgendaController };
//# sourceMappingURL=agenda.controller.js.map