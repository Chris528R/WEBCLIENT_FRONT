import type { Insignia, InsigniaRequest } from '../types'
import { api } from './client'

export const insigniasApi = {
  listar: () => api.get<Insignia[]>('/insignias').then((r) => r.data),
  obtener: (id: number) => api.get<Insignia>(`/insignias/${id}`).then((r) => r.data),
  crear: (datos: InsigniaRequest) => api.post<Insignia>('/insignias', datos).then((r) => r.data),
  actualizar: (id: number, datos: InsigniaRequest) =>
    api.put<Insignia>(`/insignias/${id}`, datos).then((r) => r.data),
  eliminar: (id: number) => api.delete<void>(`/insignias/${id}`),
}
