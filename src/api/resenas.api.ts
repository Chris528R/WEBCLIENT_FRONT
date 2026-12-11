import type { Resena, ResenaRequest } from '../types'
import { api } from './client'

export const resenasApi = {
  crear: (datos: ResenaRequest) => api.post<Resena>('/resenas', datos).then((r) => r.data),
  porEvento: (idEvento: number) =>
    api.get<Resena[]>(`/resenas/evento/${idEvento}`).then((r) => r.data),
}
