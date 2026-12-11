import { Body, Controller, Get, Header, Headers, HttpCode, Inject, Param, Post } from '@nestjs/common';

import { SesionService } from '../auth/sesion.service.js';
import { EquipoService } from './equipo.service.js';

@Controller('barberias/:slug')
export class EquipoController {

  constructor(
    @Inject(SesionService) private readonly sesiones: SesionService,
    @Inject(EquipoService) private readonly equipo: EquipoService,
  ) {}

  @Post('invitaciones')
  @Header('Cache-Control', 'no-store')
  async invitar(@Headers('authorization') token: string | undefined, @Param('slug') slug: string, @Body('email') email: unknown) {
    const propietario = await this.sesiones.perfil( token );

    return this.equipo.invitar( slug, propietario, email );
  }

  @Post('invitaciones/aceptar')
  @HttpCode(200)
  async aceptar(@Headers('authorization') token: string | undefined, @Param('slug') slug: string, @Body('codigo') codigo: unknown) {
    const usuario = await this.sesiones.perfil( token );

    return this.equipo.aceptar( slug, usuario, codigo );
  }

  @Get('equipo')
  @Header('Cache-Control', 'no-store')
  async listar(@Headers('authorization') token: string | undefined, @Param('slug') slug: string) {
    const propietario = await this.sesiones.perfil( token );

    return this.equipo.listar( slug, propietario );
  }
}
