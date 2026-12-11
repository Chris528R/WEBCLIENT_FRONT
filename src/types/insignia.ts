export interface Insignia {
  id: number
  nombre: string
  descripcion: string | null
  icono: string | null
  puntos: number
}

export interface InsigniaRequest {
  nombre: string
  descripcion?: string
  icono?: string
  puntos: number
}

/** Respuesta de GET /usuarios/{id}/insignias (endpoint nuevo). */
export interface InsigniaObtenida extends Insignia {
  fechaObtencion: string
}

export interface InsigniasUsuario {
  idUsuario: number
  puntosTotales: number
  insignias: InsigniaObtenida[]
}
