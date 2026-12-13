import { Controller, Get, Header, Headers, Inject, Param, Query } from '@nestjs/common';

import { SesionService } from '../auth/sesion.service.js';
import { AgendaService } from './agenda.service.js';

@Controller()
export class AgendaController {

  constructor(
    @Inject(SesionService) private readonly sesiones: SesionService,
    @Inject(AgendaService) private readonly agenda: AgendaService,
  ) {}

  @Get('barberias/:slug/me/agenda')
  @Header('Cache-Control', 'no-store')
  async consultarEnLocal(
    @Param('slug') slug: string,
    @Headers('authorization') autorizacion: string | undefined,
    @Query('fecha') fecha: unknown,
  ) {
    const barbero = await this.sesiones.perfil( autorizacion );

    return this.agenda.consultar( barbero, fecha, slug );
  }

  @Get('barberos/me/agenda')
  @Header('Cache-Control', 'no-store')
  async consultar(@Headers('authorization') autorizacion: string | undefined, @Query('fecha') fecha: unknown) {
    const barbero = await this.sesiones.perfil(autorizacion);

    return this.agenda.consultar(barbero, fecha);
  }
}
