import type { DataSource } from 'typeorm';
import { afterEach, describe, expect, it, vi } from 'vitest';

import type { Perfil } from '../auth/sesion.service.js';
import { AgendaService } from './agenda.service.js';

const barbero: Perfil = { id: 4, nombre: 'Luis', apellido: 'Gil', email: 'luis@example.test', rol: 'barbero' };

describe('Agenda diaria', () => {

  afterEach(() => vi.useRealTimers());

  it('elige el día de Madrid cuando la fecha se omite', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2027-01-04T23:15:00Z'));

    const query = vi.fn().mockResolvedValue([]);
    const agenda = new AgendaService({ query } as unknown as DataSource);

    expect(await agenda.consultar(barbero)).toEqual({ barberoId: 4, fecha: '2027-01-05', citas: [] });
    expect(query.mock.calls[0][1]).toEqual([4, '2027-01-05']);
  });

  it('valida la fecha y el rol antes de consultar', async () => {
    const query = vi.fn();
    const agenda = new AgendaService({ query } as unknown as DataSource);

    await expect(agenda.consultar(barbero, '2027-02-29')).rejects.toMatchObject({ status: 400 });
    await expect(agenda.consultar({ ...barbero, rol: 'cliente' })).rejects.toMatchObject({ status: 403 });
    expect(query).not.toHaveBeenCalled();
  });
});
