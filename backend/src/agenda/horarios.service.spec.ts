import type { DataSource } from 'typeorm';
import { describe, expect, it, vi } from 'vitest';

import type { Perfil } from '../auth/sesion.service.js';
import { HorariosService } from './horarios.service.js';

const barbero: Perfil = { id: 3, nombre: 'Luis', apellido: 'Gil', email: 'luis@example.test', rol: 'barbero' };

describe('Horarios semanales', () => {

  it.each([
    ['0', { inicio: '09:00', fin: '12:00', duracion: 30 }],
    ['2', { inicio: '09:00', fin: '09:20', duracion: 30 }],
    ['2', { inicio: '24:00', fin: '09:00', duracion: 15 }],
    ['2', { inicio: '09:00', fin: '24:00', duracion: 10 }],
    ['2', null],
  ])('rechaza una jornada inválida antes de modificar horarios', async (dia, datos) => {
    const transaction = vi.fn();
    const servicio = new HorariosService({ transaction } as unknown as DataSource);

    await expect(servicio.cambiar(barbero, String(dia), { datos })).rejects.toMatchObject({ status: 400 });
    expect(transaction).not.toHaveBeenCalled();
  });

  it('impide que una cuenta cliente consulte o quite jornadas', async () => {
    const servicio = new HorariosService({} as DataSource);
    const cliente = { ...barbero, rol: 'cliente' as const };

    await expect(servicio.listar(cliente)).rejects.toMatchObject({ status: 403 });
    await expect(servicio.cambiar(cliente, '2', null)).rejects.toMatchObject({ status: 403 });
  });

  it('conserva la jornada cuando quitarla afectaría a una cita', async () => {
    const query = vi.fn().mockResolvedValueOnce([{ id: 3 }]).mockResolvedValueOnce([{ id: 1 }]);
    const transaction = (_nivel: string, accion: (manager: { query: typeof query }) => unknown) => accion({ query });
    const servicio = new HorariosService({ transaction } as unknown as DataSource);

    await expect(servicio.cambiar(barbero, '2', null)).rejects.toMatchObject({ status: 409 });
    expect(query).toHaveBeenCalledTimes(2);
  });
});
