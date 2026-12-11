import axios, { AxiosError } from 'axios'
import { session } from '../auth/session'
import type { ApiError } from '../types'

/** Cliente único para hablar con Spring. Solo los archivos de src/api lo usan. */
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: { 'Content-Type': 'application/json' },
})

// Agrega "Authorization: Bearer <token>" a cada petición.
api.interceptors.request.use((config) => {
  const token = session.getToken()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Cuando el token vence o no es válido (401), el AuthProvider cierra la sesión.
let onUnauthorized: (() => void) | null = null
export function setOnUnauthorized(fn: (() => void) | null) {
  onUnauthorized = fn
}

api.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    const esLogin = error.config?.url?.includes('/auth/login')
    if (error.response?.status === 401 && !esLogin) onUnauthorized?.()
    return Promise.reject(error)
  },
)

/** Convierte cualquier error de la API en un mensaje para mostrar al usuario. */
export function mensajeDeError(error: unknown): string {
  if (axios.isAxiosError<ApiError>(error)) {
    const data = error.response?.data
    if (data?.validationErrors) {
      return Object.values(data.validationErrors).join('. ')
    }
    // Spring responde así cuando la ruta todavía no existe en el backend.
    if (error.response?.status === 404 && data?.message?.startsWith('No static resource')) {
      return 'Esta función todavía no está disponible en el servidor.'
    }
    if (data?.message) return data.message
    if (!error.response) return 'No se pudo conectar con el servidor. Revisa tu conexión.'
  }
  return 'Ocurrió un error inesperado. Intenta de nuevo.'
}

/** Errores por campo (400) para pintarlos debajo de cada input. */
export function erroresPorCampo(error: unknown): Record<string, string> {
  if (axios.isAxiosError<ApiError>(error)) return error.response?.data?.validationErrors ?? {}
  return {}
}

/** true si el backend todavía no tiene la ruta (404 "No static resource"). */
export function esEndpointFaltante(error: unknown): boolean {
  if (!axios.isAxiosError<ApiError>(error)) return false
  return error.response?.status === 404 && !!error.response.data?.message?.startsWith('No static resource')
}
