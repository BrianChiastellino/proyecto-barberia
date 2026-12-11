import type { DataSource } from 'typeorm';
import { describe, expect, it, vi } from 'vitest';

import type { Perfil } from '../auth/sesion.service.js';
import { EquipoService } from './equipo.service.js';

const usuario: Perfil = { id: 8, rol: 'cliente', email: 'ana@example.test', nombre: 'Ana', apellido: 'Gil' };

function preparar() {
  const query = vi.fn().mockResolvedValueOnce([{ id: 3 }]);
  const transaction = (accion: (manager: { query: typeof query }) => unknown) => accion({ query });

  return { servicio: new EquipoService({ transaction } as unknown as DataSource), query };
}

describe('Invitaciones de equipo', () => {

  it('impide emitir códigos a quien no es propietario del local', async () => {
    const { servicio, query } = preparar();

    query.mockResolvedValueOnce([]);
    await expect(servicio.invitar( 'local', usuario, 'otro@example.test' )).rejects.toMatchObject({ status: 403 });
    expect(query).toHaveBeenCalledTimes(2);
  });

  it('rechaza la invitación si no coincide el código, el destinatario, el local o la vigencia', async () => {
    const { servicio, query } = preparar();

    query.mockResolvedValueOnce({ affectedRows: 0 });
    await expect(servicio.aceptar( 'local', usuario, 'a'.repeat(64) )).rejects.toMatchObject({ status: 403 });
    expect(query).toHaveBeenCalledTimes(2);
  });

  it('rechaza invitar a un miembro existente', async () => {
    const { servicio, query } = preparar();

    query.mockResolvedValueOnce([{}]).mockResolvedValueOnce([{}]);
    await expect(servicio.invitar( 'local', usuario, usuario.email )).rejects.toMatchObject({ status: 409 });
    expect(query).toHaveBeenCalledTimes(3);
  });
});
