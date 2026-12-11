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
import { Body, Controller, Get, Header, Headers, HttpCode, Inject, Param, Post } from '@nestjs/common';
import { SesionService } from '../auth/sesion.service.js';
import { EquipoService } from './equipo.service.js';
let EquipoController = class EquipoController {
    sesiones;
    equipo;
    constructor(sesiones, equipo) {
        this.sesiones = sesiones;
        this.equipo = equipo;
    }
    async invitar(token, slug, email) {
        const propietario = await this.sesiones.perfil(token);
        return this.equipo.invitar(slug, propietario, email);
    }
    async aceptar(token, slug, codigo) {
        const usuario = await this.sesiones.perfil(token);
        return this.equipo.aceptar(slug, usuario, codigo);
    }
    async listar(token, slug) {
        const propietario = await this.sesiones.perfil(token);
        return this.equipo.listar(slug, propietario);
    }
};
__decorate([
    Post('invitaciones'),
    Header('Cache-Control', 'no-store'),
    __param(0, Headers('authorization')),
    __param(1, Param('slug')),
    __param(2, Body('email')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object]),
    __metadata("design:returntype", Promise)
], EquipoController.prototype, "invitar", null);
__decorate([
    Post('invitaciones/aceptar'),
    HttpCode(200),
    __param(0, Headers('authorization')),
    __param(1, Param('slug')),
    __param(2, Body('codigo')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String, Object]),
    __metadata("design:returntype", Promise)
], EquipoController.prototype, "aceptar", null);
__decorate([
    Get('equipo'),
    Header('Cache-Control', 'no-store'),
    __param(0, Headers('authorization')),
    __param(1, Param('slug')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", Promise)
], EquipoController.prototype, "listar", null);
EquipoController = __decorate([
    Controller('barberias/:slug'),
    __param(0, Inject(SesionService)),
    __param(1, Inject(EquipoService)),
    __metadata("design:paramtypes", [SesionService,
        EquipoService])
], EquipoController);
export { EquipoController };
//# sourceMappingURL=equipo.controller.js.map