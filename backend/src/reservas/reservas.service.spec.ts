import type { DataSource } from 'typeorm';
import { describe, expect, it, vi } from 'vitest';

import type { DisponibilidadService } from '../agenda/disponibilidad.service.js';
import type { Perfil } from '../auth/sesion.service.js';
import { ReservasService } from './reservas.service.js';

const cliente: Perfil = { id: 8, nombre: 'Ana', apellido: 'Gil', email: 'ana@example.com', rol: 'cliente' };
const datos = { barberoId: 4, fecha: '2027-01-04', inicio: '10:30' };

function preparar() {
  const query = vi.fn().mockResolvedValueOnce([{ id: 4 }]).mockResolvedValueOnce({ insertId: 12 });
  const manager = { query };
  const transaction = vi.fn(async (_nivel: string, accion: (m: typeof manager) => unknown) => accion(manager));
  const consultar = vi.fn().mockResolvedValue({ turnos: [{ inicio: '10:30', fin: '11:00' }] });
  const servicio = new ReservasService({ transaction } as unknown as DataSource, { consultar } as unknown as DisponibilidadService);

  return { servicio, consultar, manager, query, transaction };
}

describe('Confirmación de reservas', () => {

  it('bloquea el barbero y usa la misma transacción para consultar e insertar', async () => {
    const { servicio, consultar, manager, query } = preparar();

    const reserva = await servicio.confirmar(cliente, { ...datos, clienteId: 999 });

    expect(query.mock.calls[0][0]).toContain('FOR UPDATE');
    expect(consultar).toHaveBeenCalledWith('4', datos.fecha, manager);
    expect(query.mock.calls[1][1]).toEqual([4, cliente.id, datos.fecha, 630, 660]);
    expect(reserva).toEqual({ ...datos, id: 12, clienteId: 8, fin: '11:00', estado: 'confirmada' });
  });

  it('aborta con conflicto si el turno ha dejado de estar libre', async () => {
    const { servicio, consultar, query } = preparar();

    consultar.mockResolvedValue({ turnos: [] });

    await expect(servicio.confirmar(cliente, datos)).rejects.toMatchObject({ status: 409 });
    expect(query).toHaveBeenCalledTimes(1);
  });

  it('rechaza horarios mal formados y cuentas de barbero antes de la transacción', async () => {
    const { servicio, transaction } = preparar();

    await expect(servicio.confirmar(cliente, { ...datos, inicio: '24:00' })).rejects.toMatchObject({ status: 400 });
    await expect(servicio.confirmar({ ...cliente, rol: 'barbero' }, datos)).rejects.toMatchObject({ status: 403 });
    expect(transaction).not.toHaveBeenCalled();
  });
});

describe('Cancelación de reservas', () => {

  it('conserva una reserva confirmada que ya comenzó', async () => {
    const query = vi.fn().mockResolvedValue([{ estado: 'confirmada', fecha: '2000-01-01', inicio: '10:00' }]);
    const transaction = (accion: (manager: { query: typeof query }) => unknown) => accion({ query });
    const servicio = new ReservasService({ transaction } as unknown as DataSource, {} as DisponibilidadService);

    await expect(servicio.cancelar(cliente, '5')).rejects.toMatchObject({ status: 409 });

    expect(query).toHaveBeenCalledTimes(1);
    expect(query.mock.calls[0][1]).toEqual([5, cliente.id]);
  });
});
