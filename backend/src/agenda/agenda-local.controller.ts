import { BadRequestException, Body, Controller, Delete, Get, HttpCode, Headers, Inject, Param, Put, Query } from '@nestjs/common';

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

    if (datos === undefined) throw new BadRequestException('Indicá la jornada.');

    return this.horarios.guardarEnLocal( slug, perfil, dia, datos );
  }

  @Get('barberias/:slug/me/horarios')
  async listar(@Param('slug') slug: string, @Headers('authorization') token?: string) {
    return this.horarios.listarEnLocal( slug, await this.sesiones.perfil(token) );
  }

  @Delete('barberias/:slug/me/horarios/:dia')
  @HttpCode(204)
  async quitar(@Param('slug') slug: string, @Param('dia') dia: string, @Headers('authorization') token?: string) {
    await this.horarios.guardarEnLocal( slug, await this.sesiones.perfil(token), dia, undefined );
  }

  @Get('b/:slug/barberos/:id/disponibilidad')
  consultar(@Param('slug') slug: string, @Param('id') id: string, @Query('fecha') fecha: unknown) {
    return this.disponibilidad.consultarEnLocal( slug, id, fecha );
  }
}
