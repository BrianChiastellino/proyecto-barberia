export function calcularDisponibilidad(jornada, duracion, reservas) {
    const bloques = [];
    for (let inicio = jornada.inicio; inicio + duracion <= jornada.fin; inicio += duracion) {
        bloques.push({ inicio, fin: inicio + duracion });
    }
    return bloques.filter((bloque) => {
        const estaOcupado = reservas.some((reserva) => bloque.inicio < reserva.fin && bloque.fin > reserva.inicio);
        return !estaOcupado;
    });
}
//# sourceMappingURL=calcular-disponibilidad.js.map