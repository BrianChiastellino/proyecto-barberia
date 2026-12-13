import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { api, ErrorApi } from './api';
import type { Cita, Jornada, Local, Membresia, Miembro, Perfil, Persona, Reserva, Turno } from './api';

type Vista = 'inicio' | 'acceso' | 'reservar' | 'reservas' | 'gestion';

@Component({
  selector: 'app-root',
  imports: [FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App implements OnInit {
  private readonly cambios = inject(ChangeDetectorRef);
  vista: Vista = 'inicio';
  destino: Vista = 'inicio';
  ocupado = false;
  error = '';
  aviso = '';
  registro = false;
  nombre = '';
  apellido = '';
  email = '';
  password = '';
  perfil?: Perfil;

  locales: Local[] = [];
  local?: Local;
  barberos: Persona[] = [];
  barberoId = 0;
  fecha = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Madrid' }).format(new Date());
  turnos: Turno[] = [];
  inicioElegido = '';
  reservas: Reserva[] = [];
  cancelarId = 0;

  membresia?: Membresia;
  equipo: Miembro[] = [];
  jornadas: Jornada[] = [];
  citas: Cita[] = [];
  nombreLocal = '';
  slugNuevo = '';
  slugInvitacion = '';
  codigo = '';
  emailInvitado = '';
  invitacion = '';
  dia = 1;
  inicio = '09:00';
  fin = '13:00';
  duracion = 30;
  dias = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];

  ngOnInit() {
    this.ejecutar(async () => {
      this.locales = await api<Local[]>('/b');
      if (sessionStorage.getItem('sesion')) this.perfil = await api<Perfil>('/auth/me');
      const slug = new URLSearchParams(location.search).get('local');
      if (slug) await this.abrirLocal(await api<Local>('/b/' + encodeURIComponent(slug)));
    });
  }

  async ejecutar(accion: () => Promise<void>) {
    if (this.ocupado) return;
    this.ocupado = true;
    this.aviso = this.error = '';

    try {
      await accion();
    } catch (error) {
      if (error instanceof ErrorApi && error.estado === 401 && sessionStorage.getItem('sesion')) {
        this.limpiarSesion();
        this.vista = 'acceso';
      }
      this.error = error instanceof Error ? error.message : 'No se pudo completar la operación.';
    } finally {
      this.ocupado = false;
      this.cambios.markForCheck();
    }
  }

  async navegar(vista: Vista) {
    this.aviso = this.error = '';
    if (!this.perfil && (vista === 'reservas' || vista === 'gestion')) {
      this.destino = vista;
      this.vista = 'acceso';
      return;
    }
    this.vista = vista;
    if (vista === 'reservas') this.reservas = await api<Reserva[]>('/reservas/mis');
    if (vista === 'gestion') await this.cargarGestion(this.membresia?.slug);
    if (vista === 'inicio') {
      this.locales = await api<Local[]>('/b');
      history.replaceState(null, '', location.pathname);
    }
  }

  ir(vista: Vista) {
    return this.ejecutar(() => this.navegar(vista));
  }

  async autenticar() {
    if (this.registro) {
      await api('/auth/registro', 'POST', {
        nombre: this.nombre,
        apellido: this.apellido,
        email: this.email,
        password: this.password,
      });
      this.registro = false;
    }
    const sesion = await api<{ access_token: string }>('/auth/login', 'POST', {
      email: this.email,
      password: this.password,
    });
    sessionStorage.setItem('sesion', sesion.access_token);
    this.password = '';
    this.perfil = await api<Perfil>('/auth/me');
    await this.navegar(this.destino);
    this.destino = 'inicio';
  }

  entrar() {
    return this.ejecutar(() => this.autenticar());
  }

  private limpiarSesion() {
    sessionStorage.removeItem('sesion');
    this.perfil = this.membresia = undefined;
    this.reservas = [];
    this.equipo = [];
    this.citas = [];
    this.jornadas = [];
    this.invitacion = this.codigo = this.emailInvitado = this.password = '';
    this.cancelarId = 0;
  }

  salir() {
    return this.ejecutar(async () => {
      await api('/auth/sesion', 'DELETE');
      this.limpiarSesion();
      await this.navegar('inicio');
    });
  }

  async abrirLocal(local: Local) {
    this.local = local;
    this.barberos = await api<Persona[]>('/b/' + local.slug + '/barberos');
    this.barberoId = this.barberos[0]?.id ?? 0;
    this.vista = 'reservar';
    history.replaceState(null, '', '?local=' + local.slug);
    await this.disponibilidad();
  }

  elegir(local: Local) {
    return this.ejecutar(() => this.abrirLocal(local));
  }

  async disponibilidad() {
    this.turnos = [];
    this.inicioElegido = '';
    if (!this.local || !this.barberoId || !this.fecha) return;
    const url =
      '/b/' + this.local.slug + '/barberos/' + this.barberoId + '/disponibilidad?fecha=' + this.fecha;
    this.turnos = (await api<{ turnos: Turno[] }>(url)).turnos;
  }

  consultar() {
    return this.ejecutar(() => this.disponibilidad());
  }

  reservar() {
    return this.ejecutar(async () => {
      if (!this.perfil) {
        this.destino = 'reservar';
        this.vista = 'acceso';
        return;
      }
      try {
        await api('/b/' + this.local!.slug + '/reservas', 'POST', {
          barberoId: this.barberoId,
          fecha: this.fecha,
          inicio: this.inicioElegido,
        });
      } catch (error) {
        if (error instanceof ErrorApi && error.estado === 409) await this.disponibilidad();
        throw error;
      }
      await this.navegar('reservas');
      this.aviso = 'Tu reserva está confirmada.';
    });
  }

  cancelar(id: number) {
    return this.ejecutar(async () => {
      await api('/reservas/' + id + '/cancelar', 'PATCH');
      this.cancelarId = 0;
      await this.navegar('reservas');
      this.aviso = 'Reserva cancelada.';
    });
  }

  nombreDeLocal(id: number | null) {
    return this.locales.find((l) => l.id === id)?.nombre ?? '';
  }

  private get ruta() {
    return '/barberias/' + this.membresia!.slug;
  }

  async cargarGestion(slug?: string) {
    this.perfil = await api<Perfil>('/auth/me');
    this.membresia = this.perfil.barberias.find((m) => m.slug === slug) ?? this.perfil.barberias[0];
    this.equipo = [];
    this.citas = [];
    this.jornadas = [];
    this.invitacion = '';
    if (!this.membresia) return;
    this.jornadas = await api<Jornada[]>(this.ruta + '/me/horarios');
    await this.agenda();
    if (this.membresia.rol === 'propietario') this.equipo = await api<Miembro[]>(this.ruta + '/equipo');
  }

  gestionar(slug: string) {
    return this.ejecutar(() => this.cargarGestion(slug));
  }

  crearLocal() {
    return this.ejecutar(async () => {
      const local = await api<Local>('/barberias', 'POST', {
        nombre: this.nombreLocal,
        slug: this.slugNuevo,
      });
      this.locales = await api<Local[]>('/b');
      this.nombreLocal = this.slugNuevo = '';
      await this.cargarGestion(local.slug);
      this.aviso = 'Barbería creada. Ya podés cargar tu jornada o invitar a tu equipo.';
    });
  }

  invitar() {
    return this.ejecutar(async () => {
      this.invitacion = (
        await api<{ codigo: string }>(this.ruta + '/invitaciones', 'POST', { email: this.emailInvitado })
      ).codigo;
    });
  }

  aceptar() {
    return this.ejecutar(async () => {
      const slug = this.slugInvitacion.trim().toLowerCase();
      await api('/barberias/' + encodeURIComponent(slug) + '/invitaciones/aceptar', 'POST', {
        codigo: this.codigo.trim(),
      });
      this.codigo = '';
      await this.cargarGestion(slug);
      this.aviso = 'Ya formás parte del equipo.';
    });
  }

  guardarJornada(quitar = false) {
    return this.ejecutar(async () => {
      await api(
        this.ruta + '/me/horarios/' + this.dia,
        quitar ? 'DELETE' : 'PUT',
        quitar ? undefined : { inicio: this.inicio, fin: this.fin, duracion: this.duracion },
      );
      this.jornadas = await api<Jornada[]>(this.ruta + '/me/horarios');
      this.aviso = quitar ? 'Jornada quitada.' : 'Jornada guardada.';
    });
  }

  async agenda() {
    this.citas = [];
    this.citas = (await api<{ citas: Cita[] }>(this.ruta + '/me/agenda?fecha=' + this.fecha)).citas;
  }

  consultarAgenda() {
    return this.ejecutar(() => this.agenda());
  }
}
