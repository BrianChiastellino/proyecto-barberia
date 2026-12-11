import { Body, Controller, Get, Headers, Inject, Param, Put, Query } from '@nestjs/common';

import { SesionService } from '../auth/sesion.service.js';
import { DisponibilidadService } from './disponibilidad.service.js';
import { HorariosService } from './horarios.service.js';

@Controller()
export class AgendaLocalController {

  constructor(
    @Inject(SesionService) private readonly sesiones: SesionService,
    @Inject(HorariosService) private readonly horarios: HorariosService,
    @Inject(DisponibilidadService) private readonly disponibilidad: DisponibilidadService,
  ) {}

  @Put('barberias/:slug/me/horarios/:dia')
  async guardar(@Headers('authorization') token: string | undefined, @Param('slug') slug: string,
    @Param('dia') dia: string, @Body() datos: unknown) {
    const perfil = await this.sesiones.perfil( token );

    return this.horarios.guardarEnLocal( slug, perfil, dia, datos );
  }

  @Get('b/:slug/barberos/:id/disponibilidad')
  consultar(@Param('slug') slug: string, @Param('id') id: string, @Query('fecha') fecha: unknown) {
    return this.disponibilidad.consultarEnLocal( slug, id, fecha );
  }
}
