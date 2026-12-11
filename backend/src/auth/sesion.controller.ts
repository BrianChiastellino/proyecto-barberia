import { Body, Controller, Get, Header, Headers, HttpCode, Inject, Post } from '@nestjs/common';

import { SesionService } from './sesion.service.js';

@Controller('auth')
export class SesionController {

  constructor(@Inject(SesionService) private readonly sesiones: SesionService) {}

  @Post('login')
  @HttpCode(200)
  @Header('Cache-Control', 'no-store')
  iniciar(@Body() datos: unknown) {
    return this.sesiones.iniciar(datos);
  }

  @Get('me')
  @Header('Cache-Control', 'no-store')
  perfil(@Headers('authorization') autorizacion?: string) {
    return this.sesiones.miPerfil( autorizacion );
  }
}
