import { Body, Controller, Get, Header, Headers, Inject, Param, Patch, Post } from '@nestjs/common';

import { SesionService } from '../auth/sesion.service.js';
import { ReservasService } from './reservas.service.js';

@Controller()
export class ReservasController {

  constructor(
    @Inject(SesionService) private readonly sesiones: SesionService,
    @Inject(ReservasService) private readonly reservas: ReservasService,
  ) {}

  @Get('reservas/mis')
  @Header('Cache-Control', 'no-store')
  async listarPropias(@Headers('authorization') autorizacion: string | undefined) {
    const cliente = await this.sesiones.perfil(autorizacion);

    return this.reservas.listarPropias(cliente);
  }

  @Patch('reservas/:id/cancelar')
  async cancelar(@Headers('authorization') autorizacion: string | undefined, @Param('id') id: string) {
    const cliente = await this.sesiones.perfil(autorizacion);

    return this.reservas.cancelar(cliente, id);
  }

  @Post('b/:slug/reservas')
  async confirmarEnLocal(
    @Param('slug') slug: string,
    @Headers('authorization') autorizacion: string | undefined,
    @Body() datos: unknown,
  ) {
    const cliente = await this.sesiones.perfil( autorizacion );

    return this.reservas.confirmar( cliente, datos, slug );
  }

  @Post('reservas')
  async confirmar(@Headers('authorization') autorizacion: string | undefined, @Body() datos: unknown) {
    const cliente = await this.sesiones.perfil(autorizacion);

    return this.reservas.confirmar(cliente, datos);
  }
}
