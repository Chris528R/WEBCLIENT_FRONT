// Mismos valores que los enums de Java (mx.ipn.com.model.enums).
// Se usan tipos de texto en lugar de `enum` de TypeScript por la opción erasableSyntaxOnly.

export const ESTADOS_EVENTO = ['BORRADOR', 'PUBLICADO', 'EN_CURSO', 'FINALIZADO', 'CANCELADO'] as const
export type EstadoEvento = (typeof ESTADOS_EVENTO)[number]

export const ESTADOS_INSCRIPCION = ['PENDIENTE', 'CONFIRMADA', 'CANCELADA', 'COMPLETADA'] as const
export type EstadoInscripcion = (typeof ESTADOS_INSCRIPCION)[number]

export const MODALIDADES = ['PRESENCIAL', 'VIRTUAL', 'HIBRIDA'] as const
export type Modalidad = (typeof MODALIDADES)[number]

export const DIFICULTADES = ['BASICO', 'INTERMEDIO', 'AVANZADO'] as const
export type Dificultad = (typeof DIFICULTADES)[number]

export const TIPOS_EVIDENCIA = ['IMAGEN', 'DOCUMENTO', 'VIDEO', 'ENLACE', 'OTRO'] as const
export type TipoEvidencia = (typeof TIPOS_EVIDENCIA)[number]

export const ROLES = ['ALUMNO', 'ORGANIZADOR'] as const
export type Rol = (typeof ROLES)[number]
