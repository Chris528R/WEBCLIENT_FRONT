import type { Evidencia, EvidenciaUpload } from '../types'
import { api } from './client'

export const evidenciasApi = {
  /** Se envía como multipart/form-data (el backend usa @ModelAttribute). */
  subir: ({ idInscripcion, tipo, descripcion, archivo }: EvidenciaUpload) => {
    const form = new FormData()
    form.append('idInscripcion', String(idInscripcion))
    form.append('tipo', tipo)
    if (descripcion) form.append('descripcion', descripcion)
    form.append('archivo', archivo)
    return api
      .post<Evidencia>('/evidencias', form, { headers: { 'Content-Type': 'multipart/form-data' } })
      .then((r) => r.data)
  },
  porInscripcion: (idInscripcion: number) =>
    api.get<Evidencia[]>(`/evidencias/inscripcion/${idInscripcion}`).then((r) => r.data),
  /** Descarga el archivo con el token y regresa una URL local para mostrarlo o guardarlo. */
  archivoUrl: async (id: number) => {
    const r = await api.get<Blob>(`/evidencias/${id}/archivo`, { responseType: 'blob' })
    return URL.createObjectURL(r.data)
  },
  eliminar: (id: number) => api.delete<void>(`/evidencias/${id}`),
}
