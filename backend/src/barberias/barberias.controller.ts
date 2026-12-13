import { Body, Controller, Get, Headers, Inject, Param, Post } from '@nestjs/common';

import { SesionService } from '../auth/sesion.service.js';
import { BarberiasService } from './barberias.service.js';

@Controller('barberias')
export class BarberiasController {

  constructor(
    @Inject(SesionService) private readonly sesiones: SesionService,
    @Inject(BarberiasService) private readonly barberias: BarberiasService,
  ) {}

  @Post()
  async crear(@Headers('authorization') token: string | undefined, @Body() datos: unknown) {
    const usuario = await this.sesiones.perfil(token);

    return this.barberias.crear( usuario.id, datos );
  }
}

@Controller('b')
export class FichaController {

  constructor(@Inject(BarberiasService) private readonly barberias: BarberiasService) {}

  @Get()
  directorio() {
    return this.barberias.directorio();
  }

  @Get(':slug')
  ficha(@Param('slug') slug: string) {
    return this.barberias.ficha( slug );
  }

  @Get(':slug/barberos')
  listarBarberos(@Param('slug') slug: string) {
    return this.barberias.listarBarberos( slug );
  }
}
