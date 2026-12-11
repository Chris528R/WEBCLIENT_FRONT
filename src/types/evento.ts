import type { Categoria } from './categoria'
import type { Dificultad, EstadoEvento, Modalidad } from './enums'
import type { Insignia } from './insignia'

/** EventoResponseDTO. Las fechas llegan como texto ISO: "2026-12-12T10:00:00". */
export interface Evento {
  id: number
  nombre: string
  descripcion: string | null
  fechaInicio: string
  fechaFin: string
  estado: EstadoEvento
  cupo: number
  lugar: string | null
  modalidad: Modalidad
  dificultad: Dificultad
  categorias: Categoria[]
  insignias: Insignia[]
  inscritos: number
  cuposDisponibles: number
  /** Pendiente en el backend (ver documento de endpoints). */
  calificacionPromedio?: number | null
  totalResenas?: number
}

/** EventoRequestDTO */
export interface EventoRequest {
  nombre: string
  descripcion?: string
  fechaInicio: string
  fechaFin: string
  estado: EstadoEvento
  cupo: number
  lugar?: string
  modalidad: Modalidad
  dificultad: Dificultad
  categoriaIds: number[]
  insigniaIds: number[]
}

/** Filtros opcionales de GET /eventos */
export interface FiltrosEventos {
  categoriaId?: number
  modalidad?: Modalidad
  dificultad?: Dificultad
  estado?: EstadoEvento
}
