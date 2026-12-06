import { Body, Controller, Get, Header, Headers, Inject, Post } from '@nestjs/common';

import { SesionService } from '../auth/sesion.service.js';
import { ReservasService } from './reservas.service.js';

@Controller('reservas')
export class ReservasController {

  constructor(
    @Inject(SesionService) private readonly sesiones: SesionService,
    @Inject(ReservasService) private readonly reservas: ReservasService,
  ) {}

  @Get('mis')
  @Header('Cache-Control', 'no-store')
  async listarPropias(@Headers('authorization') autorizacion: string | undefined) {
    const cliente = await this.sesiones.perfil(autorizacion);

    return this.reservas.listarPropias(cliente);
  }

  @Post()
  async confirmar(@Headers('authorization') autorizacion: string | undefined, @Body() datos: unknown) {
    const cliente = await this.sesiones.perfil(autorizacion);

    return this.reservas.confirmar(cliente, datos);
  }
}
