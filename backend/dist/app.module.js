var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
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
let AppModule = class AppModule {
};
AppModule = __decorate([
    Module({
        imports: [ConfigModule.forRoot({ isGlobal: true }),
            TypeOrmModule.forRootAsync({
                inject: [ConfigService],
                useFactory: (config) => ({
                    type: 'mysql',
                    host: config.getOrThrow('DB_HOST'),
                    port: Number(config.getOrThrow('DB_PORT')),
                    username: config.getOrThrow('DB_USER'),
                    password: config.getOrThrow('DB_PASSWORD'),
                    database: config.getOrThrow('DB_NAME'),
                    synchronize: false,
                }),
            }),],
        controllers: [AppController, RegistroController, SesionController, DisponibilidadController, ReservasController, AgendaController, HorariosController, BarberiasController, FichaController, EquipoController, AgendaLocalController],
        providers: [AppService, RegistroService, SesionService, DisponibilidadService, ReservasService, AgendaService, HorariosService, BarberiasService, EquipoService],
    })
], AppModule);
export { AppModule };
//# sourceMappingURL=app.module.js.map