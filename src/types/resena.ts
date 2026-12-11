export interface Resena {
  idUsuario: number
  nombreUsuario: string
  idEvento: number
  calificacion: number
  comentario: string | null
}

export interface ResenaRequest {
  idUsuario: number
  idEvento: number
  calificacion: number
  comentario?: string
}
