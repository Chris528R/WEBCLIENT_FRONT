import type { Resena } from '../types'

/** Promedio con un decimal; usa el del backend si ya lo manda (calificacionPromedio). */
export function promedioResenas(resenas: Resena[], delBackend?: number | null): number | null {
  if (delBackend != null) return delBackend
  if (resenas.length === 0) return null
  return Math.round((resenas.reduce((s, r) => s + r.calificacion, 0) / resenas.length) * 10) / 10
}
