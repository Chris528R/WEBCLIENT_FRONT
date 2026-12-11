import type { Rol } from './enums'

/** UsuarioResponseDTO (con el campo rol que se agrega en el backend). */
export interface Usuario {
  id: number
  nombre: string
  apellido: string
  correo: string
  rol: Rol
  fechaRegistro: string
}

export interface UsuarioRequest {
  nombre: string
  apellido: string
  correo: string
}

export interface LoginRequest {
  correo: string
  password: string
}

export interface RegistroRequest extends LoginRequest {
  nombre: string
  apellido: string
}

/** Respuesta de POST /auth/login y POST /auth/registro */
export interface AuthResponse {
  token: string
  tipo: string
  expiraEn: number
  usuario: Usuario
}
