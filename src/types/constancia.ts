/** ConstanciaResponseDTO: metadatos de la constancia de asistencia (el PDF se pide aparte). */
export interface Constancia {
  idInscripcion: number
  nombreArchivo: string
  tamanoBytes: number
  fechaSubida: string
  url: string
}
