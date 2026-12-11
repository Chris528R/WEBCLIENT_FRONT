import type { Evento, EventoRequest, FiltrosEventos } from '../types'
import { api } from './client'

export const eventosApi = {
  listar: (filtros: FiltrosEventos = {}) =>
    api.get<Evento[]>('/eventos', { params: filtros }).then((r) => r.data),
  obtener: (id: number) => api.get<Evento>(`/eventos/${id}`).then((r) => r.data),
  crear: (datos: EventoRequest) => api.post<Evento>('/eventos', datos).then((r) => r.data),
  actualizar: (id: number, datos: EventoRequest) =>
    api.put<Evento>(`/eventos/${id}`, datos).then((r) => r.data),
  eliminar: (id: number) => api.delete<void>(`/eventos/${id}`),
}
