import type { EstadoInscripcion, Inscripcion, InscripcionRequest } from '../types'
import { api } from './client'

export const inscripcionesApi = {
  inscribir: (datos: InscripcionRequest) =>
    api.post<Inscripcion>('/inscripciones', datos).then((r) => r.data),
  obtener: (id: number) => api.get<Inscripcion>(`/inscripciones/${id}`).then((r) => r.data),
  cancelar: (id: number) =>
    api.patch<Inscripcion>(`/inscripciones/${id}/cancelar`).then((r) => r.data),
  porUsuario: (idUsuario: number) =>
    api.get<Inscripcion[]>(`/inscripciones/usuario/${idUsuario}`).then((r) => r.data),
  /** Endpoint nuevo (pase de lista). */
  porEvento: (idEvento: number, estado?: EstadoInscripcion) =>
    api
      .get<Inscripcion[]>(`/inscripciones/evento/${idEvento}`, { params: { estado } })
      .then((r) => r.data),
}
