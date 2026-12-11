import type {
  Dificultad,
  EstadoEvento,
  EstadoInscripcion,
  Modalidad,
  Rol,
  TipoEvidencia,
} from '../types'

/** Colores de los chips (mismos que el componente Chip de Figma). */
export type Tono = 'teal' | 'navy' | 'oro' | 'verde' | 'ambar' | 'rojo' | 'gris'

interface Etiqueta {
  texto: string
  tono: Tono
}

export const ESTADO_EVENTO: Record<EstadoEvento, Etiqueta> = {
  BORRADOR: { texto: 'Borrador', tono: 'ambar' },
  PUBLICADO: { texto: 'Publicado', tono: 'verde' },
  EN_CURSO: { texto: 'En curso', tono: 'teal' },
  FINALIZADO: { texto: 'Finalizado', tono: 'gris' },
  CANCELADO: { texto: 'Cancelado', tono: 'rojo' },
}

export const ESTADO_INSCRIPCION: Record<EstadoInscripcion, Etiqueta> = {
  PENDIENTE: { texto: 'Pendiente', tono: 'ambar' },
  CONFIRMADA: { texto: 'Confirmada', tono: 'verde' },
  CANCELADA: { texto: 'Cancelada', tono: 'rojo' },
  COMPLETADA: { texto: 'Completada', tono: 'navy' },
}

export const MODALIDAD: Record<Modalidad, string> = {
  PRESENCIAL: 'Presencial',
  VIRTUAL: 'Virtual',
  HIBRIDA: 'Híbrida',
}

export const DIFICULTAD: Record<Dificultad, string> = {
  BASICO: 'Básico',
  INTERMEDIO: 'Intermedio',
  AVANZADO: 'Avanzado',
}

export const TIPO_EVIDENCIA: Record<TipoEvidencia, string> = {
  IMAGEN: 'Imagen',
  DOCUMENTO: 'Documento',
  VIDEO: 'Video',
  ENLACE: 'Enlace',
  OTRO: 'Otro',
}

export const ROL: Record<Rol, string> = {
  ALUMNO: 'Alumno',
  ORGANIZADOR: 'Organizador',
}
