import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource, QueryFailedError } from 'typeorm';

export interface FichaBarberia {
  id: number;
  nombre: string;
  slug: string;
}

@Injectable()
export class BarberiasService {

  constructor(@InjectDataSource() private readonly db: DataSource) {}

  async crear(usuarioId: number, datos: unknown) {
    if (!datos || typeof datos !== 'object' || !('nombre' in datos) || !('slug' in datos)
      || typeof datos.nombre !== 'string' || typeof datos.slug !== 'string') {
      throw new BadRequestException('Enviá nombre y slug.');
    }

    const nombre = datos.nombre.trim();
    const slug = datos.slug.trim().toLowerCase();

    if (!nombre || nombre.length > 100 || slug.length > 80 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
      throw new BadRequestException('El nombre admite hasta 100 caracteres. Para el enlace usá hasta 80 letras sin acentos, números o guiones entre palabras.');
    }

    return this.db.transaction(async manager => {
      let id: number;

      try {
        const insert = await manager.query<{ insertId: number }>(
          'INSERT INTO barberias (nombre, slug) VALUES (?, ?)', [nombre, slug],
        );
        id = insert.insertId;
      } catch (error) {
        if (error instanceof QueryFailedError && 'code' in error.driverError && error.driverError.code === 'ER_DUP_ENTRY') {
          throw new ConflictException('Ese enlace ya está registrado.');
        }
        throw error;
      }

      await manager.query(
        "INSERT INTO miembros_barberia (barberia_id, usuario_id, rol) VALUES (?, ?, 'propietario')",
        [id, usuarioId],
      );

      return { id, nombre, slug, enlace: '/b/' + slug, rol: 'propietario' };
    });
  }

  async ficha(slug: string) {
    const [barberia] = await this.db.query<FichaBarberia[]>(
      'SELECT id, nombre, slug FROM barberias WHERE slug = ?', [slug.toLowerCase()],
    );

    if (!barberia) {
      throw new NotFoundException('Barbería no encontrada.');
    }

    return barberia;
  }
}
