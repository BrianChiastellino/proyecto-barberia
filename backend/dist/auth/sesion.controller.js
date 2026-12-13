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
import { Body, Controller, Delete, Get, Header, Headers, HttpCode, Inject, Post } from '@nestjs/common';
import { SesionService } from './sesion.service.js';
let SesionController = class SesionController {
    sesiones;
    constructor(sesiones) {
        this.sesiones = sesiones;
    }
    iniciar(datos) {
        return this.sesiones.iniciar(datos);
    }
    cerrar(token) {
        return this.sesiones.cerrar(token);
    }
    perfil(autorizacion) {
        return this.sesiones.miPerfil(autorizacion);
    }
};
__decorate([
    Post('login'),
    HttpCode(200),
    Header('Cache-Control', 'no-store'),
    __param(0, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], SesionController.prototype, "iniciar", null);
__decorate([
    Delete('sesion'),
    HttpCode(204),
    __param(0, Headers('authorization')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], SesionController.prototype, "cerrar", null);
__decorate([
    Get('me'),
    Header('Cache-Control', 'no-store'),
    __param(0, Headers('authorization')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], SesionController.prototype, "perfil", null);
SesionController = __decorate([
    Controller('auth'),
    __param(0, Inject(SesionService)),
    __metadata("design:paramtypes", [SesionService])
], SesionController);
export { SesionController };
//# sourceMappingURL=sesion.controller.js.map