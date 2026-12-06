import type { DataSource } from 'typeorm';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { DisponibilidadService } from './disponibilidad.service.js';

const fila = { inicio: 540, fin: 735, duracion: 30, reservaInicio: null, reservaFin: null };

function preparar(filas: unknown[]) {
  const query = vi.fn().mockResolvedValue(filas);
  const servicio = new DisponibilidadService({ query } as unknown as DataSource);

  return { servicio, query };
}

describe('Disponibilidad por barbero y fecha', () => {

  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-06T09:05:00Z'));
  });

  afterEach(() => vi.useRealTimers());

  it('filtra solapamientos parciales y el último hueco incompleto', async () => {
    const { servicio, query } = preparar([{ ...fila, reservaInicio: 585, reservaFin: 630 }]);
    const resultado = await servicio.consultar('2', '2026-12-11');

    expect(query.mock.calls[0][1]).toEqual([5, '2026-12-11', 2]);
    expect(resultado.turnos).toEqual([
      { inicio: '09:00', fin: '09:30' }, { inicio: '10:30', fin: '11:00' },
      { inicio: '11:00', fin: '11:30' }, { inicio: '11:30', fin: '12:00' },
    ]);
  });

  it('para hoy muestra solo turnos futuros en la hora de Madrid', async () => {
    const { servicio, query } = preparar([fila]);
    const resultado = await servicio.consultar('2', '2026-12-06');

    expect(resultado.turnos.map(turno => turno.inicio)).toEqual(['10:30', '11:00', '11:30']);
    expect(query.mock.calls[0][1][0]).toBe(7);
  });

  it('devuelve una lista vacía en un día sin jornada', async () => {
    const { servicio } = preparar([{ ...fila, inicio: null, fin: null, duracion: null }]);

    expect((await servicio.consultar('2', '2026-12-11')).turnos).toEqual([]);
  });

  it('responde 404 cuando no encuentra un barbero activo', async () => {
    const { servicio } = preparar([]);

    await expect(servicio.consultar('3', '2026-12-11')).rejects.toMatchObject({ status: 404 });
  });

  it.each([['2', '2027-02-29'], ['2', '2026-12-05'], ['0', '2026-12-11'], ['2', undefined]])(
    'rechaza la entrada inválida antes de consultar', async (id, fecha) => {
      const { servicio, query } = preparar([]);

      await expect(servicio.consultar(String(id), fecha)).rejects.toMatchObject({ status: 400 });
      expect(query).not.toHaveBeenCalled();
    },
  );
});
