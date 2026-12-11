import { Module } from '@nestjs/common';
import { HorariosController } from './agenda/horarios.controller.js';
import { HorariosService } from './agenda/horarios.service.js';
import { AgendaController } from './agenda/agenda.controller.js';
import { AgendaService } from './agenda/agenda.service.js';
import { DisponibilidadController } from './agenda/disponibilidad.controller.js';
import { DisponibilidadService } from './agenda/disponibilidad.service.js';
import { SesionController } from './auth/sesion.controller.js';
import { SesionService } from './auth/sesion.service.js';
import { ReservasController } from './reservas/reservas.controller.js';
import { ReservasService } from './reservas/reservas.service.js';
import { BarberiasController, FichaController } from './barberias/barberias.controller.js';
import { BarberiasService } from './barberias/barberias.service.js';
import { EquipoController } from './barberias/equipo.controller.js';
import { EquipoService } from './barberias/equipo.service.js';
import { AgendaLocalController } from './agenda/agenda-local.controller.js';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { RegistroController } from './registro/registro.controller.js';
import { RegistroService } from './registro/registro.service.js';

import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';

/**
 * ConfigModule lee el .env. 
 * Después, TypeORM usa esos valores para abrir la conexión al arrancar. 
 * Usamos Number(...) porque el puerto llega como texto y 
 * synchronize: false porque por ahora solo queremos probar la conexión
 */

@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true }),

  TypeOrmModule.forRootAsync({
    inject: [ConfigService],
    useFactory: (config: ConfigService) => ({
      type: 'mysql',
      host: config.getOrThrow<string>('DB_HOST'),
      port: Number(config.getOrThrow<string>('DB_PORT')),
      username: config.getOrThrow<string>('DB_USER'),
      password: config.getOrThrow<string>('DB_PASSWORD'),
      database: config.getOrThrow<string>('DB_NAME'),
      synchronize: false,
    }),
  }),],
  controllers: [AppController, RegistroController, SesionController, DisponibilidadController, ReservasController, AgendaController, HorariosController, BarberiasController, FichaController, EquipoController, AgendaLocalController],
  providers: [AppService, RegistroService, SesionService, DisponibilidadService, ReservasService, AgendaService, HorariosService, BarberiasService, EquipoService],
})
export class AppModule { }
