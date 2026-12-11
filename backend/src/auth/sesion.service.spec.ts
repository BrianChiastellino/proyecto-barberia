import { createHash } from 'node:crypto';
import type { DataSource } from 'typeorm';
import { beforeAll, describe, expect, it, vi } from 'vitest';

import { crearHash } from './password.js';
import { SesionService } from './sesion.service.js';

const datos = { email: ' ANA@example.com ', password: 'ejemplo-largo-123' };
let hash: string;

beforeAll(async () => {
  hash = await crearHash(datos.password);
});

function preparar() {
  const query = vi.fn();
  const servicio = new SesionService({ query } as unknown as DataSource);

  return { servicio, query };
}

describe('Sesiones', () => {

  it('emite un token y consulta el perfil con el mismo resumen guardado', async () => {
    const { servicio, query } = preparar();
    const perfil = { id: 7, nombre: 'Ana', apellido: 'Gil', email: 'ana@example.com', rol: 'cliente' };

    query.mockResolvedValueOnce([{ id: 7, rol: 'cliente', activo: 1, password_hash: hash }])
      .mockResolvedValueOnce([{ slug: 'la-esquina', rol: 'barbero' }])
      .mockResolvedValueOnce({}).mockResolvedValueOnce([perfil]);

    const sesion = await servicio.iniciar(datos);
    const resumen = createHash('sha256').update(sesion.access_token).digest();

    expect(query.mock.calls[0][1]).toEqual(['ana@example.com']);
    expect(sesion.rol).toBe('barbero');
    expect(query.mock.calls[2][1]).toEqual([resumen, 7]);
    expect(await servicio.perfil('Bearer ' + sesion.access_token)).toEqual(perfil);
    expect(query.mock.calls[3][1]).toEqual([resumen]);
  });

  it.each(['inactivo', 'desconocido', 'clave incorrecta'])('rechaza %s sin crear sesión', async caso => {
    const { servicio, query } = preparar();

    query.mockResolvedValueOnce(caso === 'desconocido' ? [] : [
      { id: 7, activo: Number(caso !== 'inactivo'), password_hash: hash },
    ]);

    const password = caso === 'clave incorrecta' ? 'otra-clave' : datos.password;

    await expect(servicio.iniciar({ ...datos, password })).rejects.toMatchObject({ status: 401 });
    expect(query).toHaveBeenCalledTimes(1);
  });

  it('rechaza peticiones de login incompletas', async () => {
    const { servicio, query } = preparar();

    await expect(servicio.iniciar({})).rejects.toMatchObject({ status: 400 });
    expect(query).not.toHaveBeenCalled();
  });

  it('exige un token y una sesión vigente para consultar el perfil', async () => {
    const { servicio, query } = preparar();

    await expect(servicio.perfil()).rejects.toMatchObject({ status: 401 });
    expect(query).not.toHaveBeenCalled();

    query.mockResolvedValueOnce([]);
    await expect(servicio.perfil('Bearer ' + '0'.repeat(64))).rejects.toMatchObject({ status: 401 });
  });
});
