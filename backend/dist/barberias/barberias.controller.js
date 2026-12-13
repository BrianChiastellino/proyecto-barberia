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
import { Body, Controller, Get, Headers, Inject, Param, Post } from '@nestjs/common';
import { SesionService } from '../auth/sesion.service.js';
import { BarberiasService } from './barberias.service.js';
let BarberiasController = class BarberiasController {
    sesiones;
    barberias;
    constructor(sesiones, barberias) {
        this.sesiones = sesiones;
        this.barberias = barberias;
    }
    async crear(token, datos) {
        const usuario = await this.sesiones.perfil(token);
        return this.barberias.crear(usuario.id, datos);
    }
};
__decorate([
    Post(),
    __param(0, Headers('authorization')),
    __param(1, Body()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", Promise)
], BarberiasController.prototype, "crear", null);
BarberiasController = __decorate([
    Controller('barberias'),
    __param(0, Inject(SesionService)),
    __param(1, Inject(BarberiasService)),
    __metadata("design:paramtypes", [SesionService,
        BarberiasService])
], BarberiasController);
export { BarberiasController };
let FichaController = class FichaController {
    barberias;
    constructor(barberias) {
        this.barberias = barberias;
    }
    directorio() {
        return this.barberias.directorio();
    }
    ficha(slug) {
        return this.barberias.ficha(slug);
    }
    listarBarberos(slug) {
        return this.barberias.listarBarberos(slug);
    }
};
__decorate([
    Get(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], FichaController.prototype, "directorio", null);
__decorate([
    Get(':slug'),
    __param(0, Param('slug')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], FichaController.prototype, "ficha", null);
__decorate([
    Get(':slug/barberos'),
    __param(0, Param('slug')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], FichaController.prototype, "listarBarberos", null);
FichaController = __decorate([
    Controller('b'),
    __param(0, Inject(BarberiasService)),
    __metadata("design:paramtypes", [BarberiasService])
], FichaController);
export { FichaController };
//# sourceMappingURL=barberias.controller.js.map