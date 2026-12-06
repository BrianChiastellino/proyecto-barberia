import { describe, expect, it, vi } from 'vitest';
import { QueryFailedError, type DataSource } from 'typeorm';

import { RegistroService } from './registro.service.js';

const cliente = { nombre: ' Ana ', apellido: 'Gil', email: 'ANA@example.com', password: 'ejemplo-largo-123' };

function preparar() {
  const query = vi.fn().mockResolvedValue({ insertId: 7 });
  const servicio = new RegistroService({ query } as unknown as DataSource);

  return { servicio, query };
}

describe('Registro de clientes', () => {
  it('guarda el hash y devuelve los datos públicos normalizados', async () => {
    const { servicio, query } = preparar();

    expect(await servicio.registrar(cliente)).toEqual({
      id: 7, nombre: 'Ana', apellido: 'Gil', email: 'ana@example.com', rol: 'cliente',
    });

    expect(query.mock.calls[0][1]).toEqual([
      'Ana', 'Gil', 'ana@example.com', expect.stringMatching(/^scrypt\$32768\$8\$3\$[a-f0-9]{32}\$[a-f0-9]{128}$/),
    ]);
  });

  it.each([{ rol: 'barbero' }, { es_propietario: true }, { email: 'ana' }, { password: 'corta' }, { nombre: ' ' }])(
    'rechaza %o antes de insertar', async cambio => {
      const { servicio, query } = preparar();

      await expect(servicio.registrar({ ...cliente, ...cambio })).rejects.toMatchObject({ status: 400 });

      expect(query).not.toHaveBeenCalled();
    },
  );

  it('responde con conflicto si MySQL detecta un duplicado', async () => {
    const { servicio, query } = preparar();
    const duplicado = Object.assign(new Error(), { code: 'ER_DUP_ENTRY' });
    query.mockRejectedValue(new QueryFailedError('INSERT', [], duplicado));

    await expect(servicio.registrar(cliente)).rejects.toMatchObject({ status: 409 });
  });
});
