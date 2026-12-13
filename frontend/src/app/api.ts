export interface Local {
  id: number;
  slug: string;
  nombre: string;
}
export interface Persona {
  id: number;
  nombre: string;
  apellido: string;
}
export interface Membresia {
  slug: string;
  rol: 'barbero' | 'propietario';
}
export interface Perfil extends Persona {
  email: string;
  barberias: Membresia[];
}
export interface Turno {
  inicio: string;
  fin: string;
}
export interface Jornada extends Turno {
  dia: number;
  duracion: number;
}
export interface Cita extends Turno {
  reservaId: number;
  cliente: string;
}
export interface Reserva extends Turno {
  id: number;
  fecha: string;
  barbero: string;
  barberiaId: number | null;
  estado: string;
}
export interface Miembro {
  usuarioId: number;
  nombre: string;
  apellido: string;
  rol: string;
}

export class ErrorApi extends Error {
  constructor(
    readonly estado: number,
    mensaje: string,
  ) {
    super(mensaje);
  }
}

export async function api<T>(ruta: string, metodo = 'GET', datos?: unknown): Promise<T> {
  const token = sessionStorage.getItem('sesion');
  const headers = new Headers();

  if (token) headers.set('Authorization', 'Bearer ' + token);
  if (datos !== undefined) headers.set('Content-Type', 'application/json');

  const respuesta = await fetch('/api' + ruta, { method: metodo, headers, body: JSON.stringify(datos) });
  if (respuesta.status === 204) return undefined as T;

  const cuerpo = await respuesta.json().catch(() => null);
  if (!respuesta.ok || cuerpo === null) {
    throw new ErrorApi(respuesta.status, cuerpo?.message ?? 'No se pudo consultar la API.');
  }
  return cuerpo;
}
