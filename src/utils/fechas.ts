// El backend manda LocalDateTime sin zona ("2026-12-12T10:00:00") y LocalDate ("2026-12-06").
// Ambos se leen como hora local. Ojo: new Date("2026-12-06") lo tomaría como UTC y en México
// mostraría un día antes, por eso las fechas sin hora se arman a mano.

const formatoFecha = new Intl.DateTimeFormat('es-MX', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
})
const formatoHora = new Intl.DateTimeFormat('es-MX', {
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
})

function aFecha(iso: string): Date {
  if (iso.length === 10) {
    const [a, m, d] = iso.split('-').map(Number)
    return new Date(a, m - 1, d)
  }
  return new Date(iso)
}

/** "12 dic 2026" */
export function formatFecha(iso: string): string {
  return formatoFecha.format(aFecha(iso)).replaceAll('.', '')
}

/** "10:00" */
export function formatHora(iso: string): string {
  return formatoHora.format(aFecha(iso))
}

/** "12 dic 2026 · 10:00 – 13:00" o, si termina otro día, "12 dic 2026 10:00 – 13 dic 2026 09:00" */
export function formatRango(inicio: string, fin: string): string {
  const mismoDia = inicio.slice(0, 10) === fin.slice(0, 10)
  if (mismoDia) return `${formatFecha(inicio)} · ${formatHora(inicio)} – ${formatHora(fin)}`
  return `${formatFecha(inicio)} ${formatHora(inicio)} – ${formatFecha(fin)} ${formatHora(fin)}`
}

/** Para <input type="datetime-local">: "2026-12-12T10:00" */
export function aInputFechaHora(iso: string): string {
  return iso.slice(0, 16)
}

/** De <input type="datetime-local"> al formato que espera Spring: "2026-12-12T10:00:00" */
export function desdeInputFechaHora(valor: string): string {
  return valor.length === 16 ? `${valor}:00` : valor
}
