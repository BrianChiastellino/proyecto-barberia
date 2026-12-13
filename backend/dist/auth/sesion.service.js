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
import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { createHash, randomBytes } from 'node:crypto';
import { DataSource } from 'typeorm';
import { verificarPassword } from './password.js';
function resumirToken(token) {
    return createHash('sha256').update(token).digest();
}
let SesionService = class SesionService {
    db;
    constructor(db) {
        this.db = db;
    }
    async iniciar(datos) {
        if (!datos || typeof datos !== 'object' || !('email' in datos) || !('password' in datos)
            || typeof datos.email !== 'string' || !datos.email.trim() || datos.email.length > 255
            || typeof datos.password !== 'string' || !datos.password || datos.password.length > 128) {
            throw new BadRequestException('Enviá email y password.');
        }
        const [cuenta] = await this.db.query('SELECT id, rol, activo, password_hash FROM usuarios WHERE email = ?', [datos.email.trim().toLowerCase()]);
        const coincide = await verificarPassword(datos.password, cuenta?.password_hash);
        if (!coincide || !cuenta?.activo) {
            throw new UnauthorizedException('Credenciales incorrectas.');
        }
        const roles = await this.rolesVisibles(cuenta);
        const token = randomBytes(32).toString('hex');
        await this.db.query('INSERT INTO sesiones (token_hash, usuario_id, vence_en) VALUES (?, ?, UTC_TIMESTAMP() + INTERVAL 1 HOUR)', [resumirToken(token), cuenta.id]);
        return { access_token: token, token_type: 'Bearer', expires_in: 3600, ...roles };
    }
    async rolesVisibles(cuenta) {
        const barberias = await this.db.query(`
      SELECT b.slug, m.rol
      FROM miembros_barberia m JOIN barberias b ON b.id = m.barberia_id
      WHERE m.usuario_id = ? ORDER BY b.slug
    `, [cuenta.id]);
        return { rol: cuenta.rol, barberias };
    }
    async cerrar(autorizacion) {
        const token = /^Bearer ([a-f0-9]{64})$/i.exec(autorizacion ?? '')?.[1];
        if (token)
            await this.db.query('DELETE FROM sesiones WHERE token_hash = ?', [resumirToken(token)]);
    }
    async miPerfil(autorizacion) {
        const cuenta = await this.perfil(autorizacion);
        const roles = await this.rolesVisibles(cuenta);
        return { ...cuenta, ...roles };
    }
    async perfil(autorizacion) {
        const token = /^Bearer ([a-f0-9]{64})$/i.exec(autorizacion ?? '')?.[1];
        if (!token) {
            throw new UnauthorizedException('Sesión inválida o vencida.');
        }
        const [usuario] = await this.db.query(`
      SELECT u.id, u.nombre, u.apellido, u.email, u.rol
      FROM sesiones s JOIN usuarios u ON u.id = s.usuario_id
      WHERE s.token_hash = ? AND s.vence_en > UTC_TIMESTAMP() AND u.activo = 1
    `, [resumirToken(token)]);
        if (!usuario) {
            throw new UnauthorizedException('Sesión inválida o vencida.');
        }
        return usuario;
    }
};
SesionService = __decorate([
    Injectable(),
    __param(0, InjectDataSource()),
    __metadata("design:paramtypes", [DataSource])
], SesionService);
export { SesionService };
//# sourceMappingURL=sesion.service.js.map