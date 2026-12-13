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
import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource, QueryFailedError } from 'typeorm';
let BarberiasService = class BarberiasService {
    db;
    constructor(db) {
        this.db = db;
    }
    async crear(usuarioId, datos) {
        if (!datos || typeof datos !== 'object' || !('nombre' in datos) || !('slug' in datos)
            || typeof datos.nombre !== 'string' || typeof datos.slug !== 'string') {
            throw new BadRequestException('Enviá nombre y slug.');
        }
        const nombre = datos.nombre.trim();
        const slug = datos.slug.trim().toLowerCase();
        if (!nombre || nombre.length > 100 || slug.length > 80 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
            throw new BadRequestException('El nombre admite hasta 100 caracteres. Para el enlace usá hasta 80 letras sin acentos, números o guiones entre palabras.');
        }
        return this.db.transaction(async (manager) => {
            let id;
            try {
                const insert = await manager.query('INSERT INTO barberias (nombre, slug) VALUES (?, ?)', [nombre, slug]);
                id = insert.insertId;
            }
            catch (error) {
                if (error instanceof QueryFailedError && 'code' in error.driverError && error.driverError.code === 'ER_DUP_ENTRY') {
                    throw new ConflictException('Ese enlace ya está registrado.');
                }
                throw error;
            }
            await manager.query("INSERT INTO miembros_barberia (barberia_id, usuario_id, rol) VALUES (?, ?, 'propietario')", [id, usuarioId]);
            return { id, nombre, slug, enlace: '/b/' + slug, rol: 'propietario' };
        });
    }
    directorio() {
        return this.db.query('SELECT id, nombre, slug FROM barberias ORDER BY nombre, id');
    }
    async ficha(slug) {
        const [barberia] = await this.db.query('SELECT id, nombre, slug FROM barberias WHERE slug = ?', [slug.toLowerCase()]);
        if (!barberia) {
            throw new NotFoundException('Barbería no encontrada.');
        }
        return barberia;
    }
    async listarBarberos(slug) {
        const local = await this.ficha(slug);
        return this.db.query(`SELECT u.id, u.nombre, u.apellido
       FROM miembros_barberia m
       JOIN usuarios u ON u.id = m.usuario_id
       WHERE m.barberia_id = ? AND u.activo = 1
         AND (m.rol = 'barbero' OR EXISTS (SELECT 1 FROM horarios_barberia h
           WHERE h.barberia_id = m.barberia_id AND h.barbero_id = u.id))
       ORDER BY u.apellido, u.nombre, u.id`, [local.id]);
    }
};
BarberiasService = __decorate([
    Injectable(),
    __param(0, InjectDataSource()),
    __metadata("design:paramtypes", [DataSource])
], BarberiasService);
export { BarberiasService };
//# sourceMappingURL=barberias.service.js.map