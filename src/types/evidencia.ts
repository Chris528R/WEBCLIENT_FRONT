import type { TipoEvidencia } from './enums'

/** EvidenciaResponseDTO */
export interface Evidencia {
  id: number
  idInscripcion: number
  tipo: TipoEvidencia
  nombreArchivo: string
  tipoContenido: string
  descripcion: string | null
  url: string
  fechaSubida: string
}

export interface EvidenciaUpload {
  idInscripcion: number
  tipo: TipoEvidencia
  descripcion?: string
  archivo: File
}
