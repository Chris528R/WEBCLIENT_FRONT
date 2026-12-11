import type { AuthResponse, LoginRequest, RegistroRequest, Usuario } from '../types'
import { api } from './client'

export const authApi = {
  login: (datos: LoginRequest) => api.post<AuthResponse>('/auth/login', datos).then((r) => r.data),
  registro: (datos: RegistroRequest) =>
    api.post<AuthResponse>('/auth/registro', datos).then((r) => r.data),
  me: () => api.get<Usuario>('/auth/me').then((r) => r.data),
}
