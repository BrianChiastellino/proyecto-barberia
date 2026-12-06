import { BadRequestException, ConflictException, Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { randomBytes, scrypt } from 'node:crypto';
import { DataSource, QueryFailedError } from 'typeorm';

function derivarClave(password: string, sal: string): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(password, sal, 64, { N: 32768, r: 8, p: 3, maxmem: 64 * 1024 * 1024 }, (error, clave) => {
      if (error) reject(error);
      else resolve(clave);
    });
  });
}

const camposPermitidos = new Set(['nombre', 'apellido', 'email', 'password']);

function leerTexto(valor: unknown, campo: string, maximo: number): string {
  if (typeof valor !== 'string' || !valor.trim() || valor.trim().length > maximo) {
    throw new BadRequestException(`El campo ${campo} es obligatorio y admite hasta ${maximo} caracteres.`);
  }

  return valor.trim();
}

@Injectable()
export class RegistroService {

  constructor(@InjectDataSource() private readonly db: DataSource) {}

  async registrar(datos: unknown) {
    if (!datos || typeof datos !== 'object' || Array.isArray(datos)
      || Object.keys(datos).some(campo => !camposPermitidos.has(campo))) {
      throw new BadRequestException('Enviá nombre, apellido, email y password.');
    }

    const entrada = datos as Record<string, unknown>;
    const nombre = leerTexto(entrada.nombre, 'nombre', 100);
    const apellido = leerTexto(entrada.apellido, 'apellido', 100);
    const email = leerTexto(entrada.email, 'email', 255).toLowerCase();

    if (email.length > 255 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/u.test(email)) {
      throw new BadRequestException('El email es inválido.');
    }

    const password = entrada.password;

    if (typeof password !== 'string' || password.length < 12 || password.length > 128) {
      throw new BadRequestException('La contraseña debe tener entre 12 y 128 caracteres.');
    }

    const sal = randomBytes(16).toString('hex');
    const clave = await derivarClave(password, sal);
    const hash = `scrypt$32768$8$3$${sal}$${clave.toString('hex')}`;

    try {
      const resultado = await this.db.query<{ insertId: number }>(
        'INSERT INTO usuarios (nombre, apellido, email, password_hash) VALUES (?, ?, ?, ?)',
        [nombre, apellido, email, hash],
      );

      return { id: resultado.insertId, nombre, apellido, email, rol: 'cliente' };
    } catch (error) {
      if (error instanceof QueryFailedError && 'code' in error.driverError
        && error.driverError.code === 'ER_DUP_ENTRY') {
        throw new ConflictException('El email ya está registrado.');
      }

      throw error;
    }
  }
}
