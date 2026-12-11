import type { Asistencia, AsistenciaRequest } from '../types'
import { api } from './client'

export const asistenciasApi = {
  registrar: (datos: AsistenciaRequest) =>
    api.post<Asistencia>('/asistencias', datos).then((r) => r.data),
  obtener: (idInscripcion: number) =>
    api.get<Asistencia>(`/asistencias/${idInscripcion}`).then((r) => r.data),
}
