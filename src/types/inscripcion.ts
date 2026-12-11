import type { EstadoInscripcion } from './enums'

/** InscripcionResponseDTO */
export interface Inscripcion {
  id: number
  idUsuario: number
  nombreUsuario: string
  idEvento: number
  nombreEvento: string
  fechaInscripcion: string
  estado: EstadoInscripcion
  asistenciaRegistrada: boolean
}

export interface InscripcionRequest {
  idUsuario: number
  idEvento: number
}
