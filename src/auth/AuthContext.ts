import { createContext } from 'react'
import type { LoginRequest, RegistroRequest, Usuario } from '../types'

export interface AuthContextValue {
  usuario: Usuario | null
  /** true mientras se recupera la sesión al recargar la página (GET /auth/me). */
  cargando: boolean
  login: (datos: LoginRequest) => Promise<Usuario>
  registro: (datos: RegistroRequest) => Promise<Usuario>
  logout: () => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)
