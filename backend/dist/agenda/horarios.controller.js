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
import { Body, Controller, Delete, Get, Headers, HttpCode, Inject, Param, Put } from '@nestjs/common';
import { SesionService } from '../auth/sesion.service.js';
import { HorariosService } from './horarios.service.js';
let HorariosController = class HorariosController {
    sesiones;
    horarios;
    constructor(sesiones, horarios) {
        this.sesiones = sesiones;
        this.horarios = horarios;
    }
    async listar(token) {
        return this.horarios.listar(await this.sesiones.perfil(token));
    }
    async guardar(token, dia, datos) {
        return this.horarios.cambiar(await this.sesiones.perfil(token), dia, { datos });
    }
    async quitar(token, dia) {
        await this.horarios.cambiar(await this.sesiones.perfil(token), dia, null);
    }
};
__decorate([
    Get(),
    __param(0, Headers('authorization')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], HorariosController.prototype, "listar", null);
__decorate([
    Put(':dia'),
    __param(0, Headers('authorization')),
    __param(1, Param('dia')),
    __param(2, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object]),
    __metadata("design:returntype", Promise)
], HorariosController.prototype, "guardar", null);
__decorate([
    Delete(':dia'),
    HttpCode(204),
    __param(0, Headers('authorization')),
    __param(1, Param('dia')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], HorariosController.prototype, "quitar", null);
HorariosController = __decorate([
    Controller('barberos/me/horarios'),
    __param(0, Inject(SesionService)),
    __param(1, Inject(HorariosService)),
    __metadata("design:paramtypes", [SesionService,
        HorariosService])
], HorariosController);
export { HorariosController };
//# sourceMappingURL=horarios.controller.js.map