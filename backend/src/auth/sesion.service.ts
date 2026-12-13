import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { createHash, randomBytes } from 'node:crypto';
import { DataSource } from 'typeorm';

import { verificarPassword } from './password.js';

export interface Perfil {
  id: number;
  nombre: string;
  apellido: string;
  email: string;
  rol: 'cliente' | 'barbero';
}

export interface Membresia {
  slug: string;
  rol: 'barbero' | 'propietario';
}

interface Cuenta {
  rol: Perfil['rol'];
  id: number;
  activo: number;
  password_hash: string;
}

function resumirToken(token: string): Buffer {
  return createHash('sha256').update(token).digest();
}

@Injectable()
export class SesionService {

  constructor(@InjectDataSource() private readonly db: DataSource) {}

  async iniciar(datos: unknown) {
    if (!datos || typeof datos !== 'object' || !('email' in datos) || !('password' in datos)
      || typeof datos.email !== 'string' || !datos.email.trim() || datos.email.length > 255
      || typeof datos.password !== 'string' || !datos.password || datos.password.length > 128) {
      throw new BadRequestException('Enviá email y password.');
    }

    const [cuenta] = await this.db.query<Cuenta[]>(
      'SELECT id, rol, activo, password_hash FROM usuarios WHERE email = ?',
      [datos.email.trim().toLowerCase()],
    );

    const coincide = await verificarPassword(datos.password, cuenta?.password_hash);

    if (!coincide || !cuenta?.activo) {
      throw new UnauthorizedException('Credenciales incorrectas.');
    }

    const roles = await this.rolesVisibles( cuenta );
    const token = randomBytes(32).toString('hex');

    await this.db.query(
      'INSERT INTO sesiones (token_hash, usuario_id, vence_en) VALUES (?, ?, UTC_TIMESTAMP() + INTERVAL 1 HOUR)',
      [resumirToken(token), cuenta.id],
    );

    return { access_token: token, token_type: 'Bearer', expires_in: 3600, ...roles };
  }

  private async rolesVisibles(cuenta: Pick<Perfil, 'id' | 'rol'>) {
    const barberias = await this.db.query<Membresia[]>(`
      SELECT b.slug, m.rol
      FROM miembros_barberia m JOIN barberias b ON b.id = m.barberia_id
      WHERE m.usuario_id = ? ORDER BY b.slug
    `, [cuenta.id]);

    return { rol: cuenta.rol, barberias };
  }

  async cerrar(autorizacion?: string) {
    const token = /^Bearer ([a-f0-9]{64})$/i.exec(autorizacion ?? '')?.[1];

    if (token) await this.db.query('DELETE FROM sesiones WHERE token_hash = ?', [resumirToken(token)]);
  }

  async miPerfil(autorizacion?: string) {
    const cuenta = await this.perfil( autorizacion );
    const roles = await this.rolesVisibles( cuenta );

    return { ...cuenta, ...roles };
  }

  async perfil(autorizacion?: string): Promise<Perfil> {
    const token = /^Bearer ([a-f0-9]{64})$/i.exec(autorizacion ?? '')?.[1];

    if (!token) {
      throw new UnauthorizedException('Sesión inválida o vencida.');
    }

    const [usuario] = await this.db.query<Perfil[]>(`
      SELECT u.id, u.nombre, u.apellido, u.email, u.rol
      FROM sesiones s JOIN usuarios u ON u.id = s.usuario_id
      WHERE s.token_hash = ? AND s.vence_en > UTC_TIMESTAMP() AND u.activo = 1
    `, [resumirToken(token)]);

    if (!usuario) {
      throw new UnauthorizedException('Sesión inválida o vencida.');
    }

    return usuario;
  }
}
