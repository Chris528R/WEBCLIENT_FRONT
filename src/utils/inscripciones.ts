import type { Evento, Inscripcion } from '../types'

/** La inscripción vigente del alumno a un evento (ignora las canceladas). */
export function inscripcionActiva(inscripciones: Inscripcion[] | undefined, idEvento: number) {
  return inscripciones?.find((i) => i.idEvento === idEvento && i.estado !== 'CANCELADA')
}

/** Estado del alumno frente a un evento: define qué muestra el detalle (pantallas 05a, 05b y 05c). */
export type EstadoAlumno = 'no-inscrito' | 'inscrito' | 'asistio'

export function estadoAlumno(inscripcion: Inscripcion | undefined): EstadoAlumno {
  if (!inscripcion) return 'no-inscrito'
  return inscripcion.asistenciaRegistrada ? 'asistio' : 'inscrito'
}

/** El backend solo acepta inscripciones en eventos publicados o en curso y con cupo. */
export function aceptaInscripciones(evento: Evento) {
  return (evento.estado === 'PUBLICADO' || evento.estado === 'EN_CURSO') && evento.cuposDisponibles > 0
}

export function puedeCancelar(inscripcion: Inscripcion) {
  return (inscripcion.estado === 'CONFIRMADA' || inscripcion.estado === 'PENDIENTE') && !inscripcion.asistenciaRegistrada
}
