import { Body, Controller, Headers, Inject, Post } from '@nestjs/common';

import { SesionService } from '../auth/sesion.service.js';
import { ReservasService } from './reservas.service.js';

@Controller('reservas')
export class ReservasController {

  constructor(
    @Inject(SesionService) private readonly sesiones: SesionService,
    @Inject(ReservasService) private readonly reservas: ReservasService,
  ) {}

  @Post()
  async confirmar(@Headers('authorization') autorizacion: string | undefined, @Body() datos: unknown) {
    const cliente = await this.sesiones.perfil(autorizacion);

    return this.reservas.confirmar(cliente, datos);
  }
}
