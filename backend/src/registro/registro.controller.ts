import { Body, Controller, Inject, Post } from '@nestjs/common';

import { RegistroService } from './registro.service.js';

@Controller('auth')
export class RegistroController {

  constructor(@Inject(RegistroService) private readonly registro: RegistroService) {}

  @Post('registro')
  registrar(@Body() datos: unknown) {
    return this.registro.registrar(datos);
  }
}
