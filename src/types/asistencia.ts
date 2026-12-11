import type { Insignia } from './insignia'

export interface AsistenciaRequest {
  idInscripcion: number
  metodoVerificacion: string
}

/** AsistenciaResponseDTO */
export interface Asistencia {
  idInscripcion: number
  idUsuario: number
  idEvento: number
  fechaRegistro: string
  metodoVerificacion: string
  insigniasOtorgadas: Insignia[]
}
