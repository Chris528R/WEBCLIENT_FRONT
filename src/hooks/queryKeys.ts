import type { FiltrosEventos } from '../types'

/** Llaves de TanStack Query en un solo lugar, para invalidar cachés sin errores de dedo. */
export const queryKeys = {
  me: ['auth', 'me'] as const,
  eventos: (filtros: FiltrosEventos = {}) => ['eventos', filtros] as const,
  evento: (id: number) => ['eventos', 'detalle', id] as const,
  inscripcionesUsuario: (idUsuario: number) => ['inscripciones', 'usuario', idUsuario] as const,
  inscripcionesEvento: (idEvento: number) => ['inscripciones', 'evento', idEvento] as const,
  resenasEvento: (idEvento: number) => ['resenas', idEvento] as const,
  evidencias: (idInscripcion: number) => ['evidencias', idInscripcion] as const,
  constancia: (idInscripcion: number) => ['constancias', idInscripcion] as const,
  categorias: ['categorias'] as const,
  insignias: ['insignias'] as const,
  insigniasUsuario: (idUsuario: number) => ['usuarios', idUsuario, 'insignias'] as const,
}
