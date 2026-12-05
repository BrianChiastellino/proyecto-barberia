export interface Bloque {
  inicio: number;
  fin: number;
}

// Los horarios se expresan en minutos desde medianoche para un mismo barbero y día.
export function calcularDisponibilidad(
  jornada: Bloque,
  duracion: 15 | 30 | 45 | 60,
  reservas: readonly Bloque[],
): Bloque[] {
  const bloques: Bloque[] = [];

  for (let inicio = jornada.inicio; inicio + duracion <= jornada.fin; inicio += duracion) {
    bloques.push({ inicio, fin: inicio + duracion });
  }

  return bloques.filter((bloque) => {
    const estaOcupado = reservas.some(
      (reserva) => bloque.inicio < reserva.fin && bloque.fin > reserva.inicio,
    );
    return !estaOcupado;
  });
}
