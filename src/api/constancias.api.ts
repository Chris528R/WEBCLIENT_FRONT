import axios from 'axios'
import type { ApiError, Constancia } from '../types'
import { api } from './client'

const ruta = (idInscripcion: number) => `/asistencias/${idInscripcion}/constancia`

export const constanciasApi = {
  /** Metadatos de la constancia, o null si el organizador todavía no la sube. */
  obtener: async (idInscripcion: number): Promise<Constancia | null> => {
    try {
      const r = await api.get<Constancia>(ruta(idInscripcion))
      return r.data
    } catch (error) {
      // 404 del backend = "no tiene constancia". El 404 "No static resource" (ruta inexistente) sí se propaga.
      if (
        axios.isAxiosError<ApiError>(error) &&
        error.response?.status === 404 &&
        !error.response.data?.message?.startsWith('No static resource')
      ) {
        return null
      }
      throw error
    }
  },
  /** Solo organizador. Multipart con el campo "archivo"; si ya había una constancia, la reemplaza. */
  subir: (idInscripcion: number, archivo: File) => {
    const form = new FormData()
    form.append('archivo', archivo)
    return api
      .put<Constancia>(ruta(idInscripcion), form, { headers: { 'Content-Type': 'multipart/form-data' } })
      .then((r) => r.data)
  },
  /** El PDF se pide con el token (un <a href> directo daría 401). */
  archivo: (idInscripcion: number) =>
    api.get<Blob>(`${ruta(idInscripcion)}/archivo`, { responseType: 'blob' }).then((r) => r.data),
  eliminar: (idInscripcion: number) => api.delete<void>(ruta(idInscripcion)),
}
