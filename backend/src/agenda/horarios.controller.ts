import { Body, Controller, Delete, Get, Headers, HttpCode, Inject, Param, Put } from '@nestjs/common';

import { SesionService } from '../auth/sesion.service.js';
import { HorariosService } from './horarios.service.js';

@Controller('barberos/me/horarios')
export class HorariosController {

  constructor(
    @Inject(SesionService) private readonly sesiones: SesionService,
    @Inject(HorariosService) private readonly horarios: HorariosService,
  ) {}

  @Get()
  async listar(@Headers('authorization') token?: string) {
    return this.horarios.listar(await this.sesiones.perfil(token));
  }

  @Put(':dia')
  async guardar(@Headers('authorization') token: string | undefined, @Param('dia') dia: string, @Body() datos: unknown) {
    return this.horarios.cambiar(await this.sesiones.perfil(token), dia, { datos });
  }

  @Delete(':dia')
  @HttpCode(204)
  async quitar(@Headers('authorization') token: string | undefined, @Param('dia') dia: string) {
    await this.horarios.cambiar(await this.sesiones.perfil(token), dia, null);
  }
}
