const reloj = new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'Europe/Madrid', year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
});
export function fechaYHoraLocal() {
    return reloj.format(new Date());
}
//# sourceMappingURL=hora-local.js.map