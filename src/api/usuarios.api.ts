import type { InsigniasUsuario, Usuario, UsuarioRequest } from '../types'
import { api } from './client'

export const usuariosApi = {
  listar: () => api.get<Usuario[]>('/usuarios').then((r) => r.data),
  obtener: (id: number) => api.get<Usuario>(`/usuarios/${id}`).then((r) => r.data),
  actualizar: (id: number, datos: UsuarioRequest) =>
    api.put<Usuario>(`/usuarios/${id}`, datos).then((r) => r.data),
  eliminar: (id: number) => api.delete<void>(`/usuarios/${id}`),
  /** Endpoint nuevo (perfil). */
  insignias: (id: number) =>
    api.get<InsigniasUsuario>(`/usuarios/${id}/insignias`).then((r) => r.data),
}
