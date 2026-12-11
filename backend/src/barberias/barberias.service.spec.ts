import type { DataSource } from 'typeorm';
import { describe, expect, it, vi } from 'vitest';

import { BarberiasService } from './barberias.service.js';

describe('Alta de barbería', () => {

  it.each(['', 'la esquina', 'la/esquina', '-inicio', 'dos--guiones'])('rechaza el enlace inválido %s', async slug => {
    const transaction = vi.fn();
    const servicio = new BarberiasService({ transaction } as unknown as DataSource);

    await expect(servicio.crear(3, { nombre: 'Prueba', slug })).rejects.toMatchObject({ status: 400 });
    expect(transaction).not.toHaveBeenCalled();
  });

  it('propaga el fallo de la membresía para revertir toda la transacción', async () => {
    const fallo = new Error('No se pudo vincular al propietario');
    const query = vi.fn().mockResolvedValueOnce({ insertId: 7 }).mockRejectedValueOnce(fallo);
    const transaction = (accion: (m: { query: typeof query }) => unknown) => accion({ query });
    const servicio = new BarberiasService({ transaction } as unknown as DataSource);

    await expect(servicio.crear(3, { nombre: 'Prueba', slug: ' LOCAL-1 ' })).rejects.toBe(fallo);
    expect(query.mock.calls[0][1]).toEqual(['Prueba', 'local-1']);
    expect(query.mock.calls[1][1]).toEqual([7, 3]);
  });
});
