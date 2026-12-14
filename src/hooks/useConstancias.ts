import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { constanciasApi } from '../api/constancias.api'
import { queryKeys } from './queryKeys'

/** Constancia de una inscripción: null si aún no se sube. Solo se consulta si hay asistencia. */
export function useConstancia(idInscripcion: number | undefined) {
  return useQuery({
    queryKey: queryKeys.constancia(idInscripcion ?? 0),
    queryFn: () => constanciasApi.obtener(idInscripcion!),
    enabled: !!idInscripcion,
    retry: false,
  })
}

export function useSubirConstancia(idInscripcion: number) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (archivo: File) => constanciasApi.subir(idInscripcion, archivo),
    onSuccess: (constancia) => queryClient.setQueryData(queryKeys.constancia(idInscripcion), constancia),
  })
}

export function useEliminarConstancia(idInscripcion: number) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => constanciasApi.eliminar(idInscripcion),
    onSuccess: () => queryClient.setQueryData(queryKeys.constancia(idInscripcion), null),
  })
}
