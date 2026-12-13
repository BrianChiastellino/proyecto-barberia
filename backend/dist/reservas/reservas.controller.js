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
import { Body, Controller, Get, Header, Headers, Inject, Param, Patch, Post } from '@nestjs/common';
import { SesionService } from '../auth/sesion.service.js';
import { ReservasService } from './reservas.service.js';
let ReservasController = class ReservasController {
    sesiones;
    reservas;
    constructor(sesiones, reservas) {
        this.sesiones = sesiones;
        this.reservas = reservas;
    }
    async listarPropias(autorizacion) {
        const cliente = await this.sesiones.perfil(autorizacion);
        return this.reservas.listarPropias(cliente);
    }
    async cancelar(autorizacion, id) {
        const cliente = await this.sesiones.perfil(autorizacion);
        return this.reservas.cancelar(cliente, id);
    }
    async confirmarEnLocal(slug, autorizacion, datos) {
        const cliente = await this.sesiones.perfil(autorizacion);
        return this.reservas.confirmar(cliente, datos, slug);
    }
    async confirmar(autorizacion, datos) {
        const cliente = await this.sesiones.perfil(autorizacion);
        return this.reservas.confirmar(cliente, datos);
    }
};
__decorate([
    Get('reservas/mis'),
    Header('Cache-Control', 'no-store'),
    __param(0, Headers('authorization')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], ReservasController.prototype, "listarPropias", null);
__decorate([
    Patch('reservas/:id/cancelar'),
    __param(0, Headers('authorization')),
    __param(1, Param('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], ReservasController.prototype, "cancelar", null);
__decorate([
    Post('b/:slug/reservas'),
    __param(0, Param('slug')),
    __param(1, Headers('authorization')),
    __param(2, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, Object]),
    __metadata("design:returntype", Promise)
], ReservasController.prototype, "confirmarEnLocal", null);
__decorate([
    Post('reservas'),
    __param(0, Headers('authorization')),
    __param(1, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], ReservasController.prototype, "confirmar", null);
ReservasController = __decorate([
    Controller(),
    __param(0, Inject(SesionService)),
    __param(1, Inject(ReservasService)),
    __metadata("design:paramtypes", [SesionService,
        ReservasService])
], ReservasController);
export { ReservasController };
//# sourceMappingURL=reservas.controller.js.map