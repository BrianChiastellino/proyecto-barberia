import { Controller, Get, Inject, Param, Query } from '@nestjs/common';

import { DisponibilidadService } from './disponibilidad.service.js';

@Controller('barberos')
export class DisponibilidadController {

  constructor(@Inject(DisponibilidadService) private readonly disponibilidad: DisponibilidadService) {}

  @Get(':id/disponibilidad')
  consultar(@Param('id') id: string, @Query('fecha') fecha: unknown) {
    return this.disponibilidad.consultar(id, fecha);
  }
}
