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
import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { createHash, randomBytes } from 'node:crypto';
import { DataSource } from 'typeorm';
function resumen(codigo) {
    return createHash('sha256').update(codigo).digest();
}
async function exigirPropietario(manager, local, usuario) {
    const miembros = await manager.query("SELECT 1 FROM miembros_barberia WHERE barberia_id = ? AND usuario_id = ? AND rol = 'propietario'", [local, usuario]);
    if (!miembros.length) {
        throw new ForbiddenException('Solo el propietario puede gestionar el equipo.');
    }
}
async function buscarLocal(manager, slug, bloquear) {
    const sql = 'SELECT id FROM barberias WHERE slug = ?';
    const [local] = await manager.query(bloquear ? sql + ' FOR UPDATE' : sql, [slug.toLowerCase()]);
    if (!local) {
        throw new NotFoundException('Barbería no encontrada.');
    }
    return local.id;
}
let EquipoService = class EquipoService {
    db;
    constructor(db) {
        this.db = db;
    }
    async invitar(slug, propietario, valor) {
        const email = typeof valor === 'string' ? valor.trim().toLowerCase() : '';
        if (email.length > 255 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            throw new BadRequestException('Indicá un email válido.');
        }
        return this.db.transaction(async (manager) => {
            const local = await buscarLocal(manager, slug, true);
            await exigirPropietario(manager, local, propietario.id);
            const miembros = await manager.query(`
        SELECT 1 FROM miembros_barberia m JOIN usuarios u ON u.id = m.usuario_id
        WHERE m.barberia_id = ? AND u.email = ?
      `, [local, email]);
            if (miembros.length) {
                throw new ConflictException('Esta cuenta ya pertenece al equipo.');
            }
            const codigo = randomBytes(32).toString('hex');
            const hash = resumen(codigo);
            await manager.query(`
        INSERT INTO invitaciones_barberia (barberia_id, email, codigo_hash, vence_en)
        VALUES (?, ?, ?, UTC_TIMESTAMP() + INTERVAL 1 DAY)
        ON DUPLICATE KEY UPDATE codigo_hash = ?, vence_en = UTC_TIMESTAMP() + INTERVAL 1 DAY
      `, [local, email, hash, hash]);
            return { barberiaId: local, email, codigo, validezHoras: 24 };
        });
    }
    async aceptar(slug, usuario, codigo) {
        if (typeof codigo !== 'string' || !/^[a-f0-9]{64}$/.test(codigo)) {
            throw new BadRequestException('Código de invitación inválido.');
        }
        return this.db.transaction(async (manager) => {
            const local = await buscarLocal(manager, slug, true);
            const usada = await manager.query(`
        DELETE FROM invitaciones_barberia
        WHERE barberia_id = ? AND codigo_hash = ? AND email = ? AND vence_en > UTC_TIMESTAMP()
      `, [local, resumen(codigo), usuario.email]);
            if (usada.affectedRows !== 1) {
                throw new ForbiddenException('La invitación no está disponible para esta cuenta.');
            }
            await manager.query("INSERT INTO miembros_barberia (barberia_id, usuario_id, rol) VALUES (?, ?, 'barbero')", [local, usuario.id]);
            await manager.query("UPDATE usuarios SET rol = 'barbero' WHERE id = ? AND rol = 'cliente'", [usuario.id]);
            return { barberiaId: local, usuarioId: usuario.id, rol: 'barbero' };
        });
    }
    async listar(slug, propietario) {
        const local = await buscarLocal(this.db.manager, slug, false);
        await exigirPropietario(this.db.manager, local, propietario.id);
        return this.db.query(`
      SELECT u.id AS usuarioId, u.nombre, u.apellido, m.rol FROM miembros_barberia m
      JOIN usuarios u ON u.id = m.usuario_id WHERE m.barberia_id = ? ORDER BY u.apellido, u.nombre, u.id
    `, [local]);
    }
};
EquipoService = __decorate([
    Injectable(),
    __param(0, InjectDataSource()),
    __metadata("design:paramtypes", [DataSource])
], EquipoService);
export { EquipoService };
//# sourceMappingURL=equipo.service.js.map