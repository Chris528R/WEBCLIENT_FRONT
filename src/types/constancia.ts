/**
 * ConstanciaResponseDTO: metadatos de la constancia de asistencia (el PDF se pide aparte).
 * generada = true: el organizador no ha subido un PDF y el backend entrega una constancia
 * predeterminada que genera al momento (sin tamaño ni fecha de subida).
 */
export interface Constancia {
  idInscripcion: number
  generada: boolean
  nombreArchivo: string
  tamanoBytes: number | null
  fechaSubida: string | null
  url: string
}
