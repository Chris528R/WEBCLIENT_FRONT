import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { evidenciasApi } from '../api/evidencias.api'
import type { EvidenciaUpload } from '../types'
import { queryKeys } from './queryKeys'

export function useEvidencias(idInscripcion: number | undefined) {
  return useQuery({
    queryKey: queryKeys.evidencias(idInscripcion ?? 0),
    queryFn: () => evidenciasApi.porInscripcion(idInscripcion!),
    enabled: !!idInscripcion,
  })
}

export function useSubirEvidencia() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (datos: EvidenciaUpload) => evidenciasApi.subir(datos),
    onSuccess: (_r, datos) =>
      queryClient.invalidateQueries({ queryKey: queryKeys.evidencias(datos.idInscripcion) }),
  })
}

export function useEliminarEvidencia(idInscripcion: number) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => evidenciasApi.eliminar(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.evidencias(idInscripcion) }),
  })
}
