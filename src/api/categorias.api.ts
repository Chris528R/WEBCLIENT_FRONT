import type { Categoria, CategoriaRequest } from '../types'
import { api } from './client'

export const categoriasApi = {
  listar: () => api.get<Categoria[]>('/categorias').then((r) => r.data),
  obtener: (id: number) => api.get<Categoria>(`/categorias/${id}`).then((r) => r.data),
  crear: (datos: CategoriaRequest) => api.post<Categoria>('/categorias', datos).then((r) => r.data),
  actualizar: (id: number, datos: CategoriaRequest) =>
    api.put<Categoria>(`/categorias/${id}`, datos).then((r) => r.data),
  eliminar: (id: number) => api.delete<void>(`/categorias/${id}`),
}
