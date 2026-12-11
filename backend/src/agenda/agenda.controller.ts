import { Controller, Get, Header, Headers, Inject, Query } from '@nestjs/common';

import { SesionService } from '../auth/sesion.service.js';
import { AgendaService } from './agenda.service.js';

@Controller('barberos/me/agenda')
export class AgendaController {

  constructor(
    @Inject(SesionService) private readonly sesiones: SesionService,
    @Inject(AgendaService) private readonly agenda: AgendaService,
  ) {}

  @Get()
  @Header('Cache-Control', 'no-store')
  async consultar(@Headers('authorization') autorizacion: string | undefined, @Query('fecha') fecha: unknown) {
    const barbero = await this.sesiones.perfil(autorizacion);

    return this.agenda.consultar(barbero, fecha);
  }
}
