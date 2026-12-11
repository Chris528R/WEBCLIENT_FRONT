import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { asistenciasApi } from '../api/asistencias.api'
import type { AsistenciaRequest } from '../types'

export function useRegistrarAsistencia() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (datos: AsistenciaRequest) => asistenciasApi.registrar(datos),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['inscripciones'] }),
  })
}

export function useAsistencia(idInscripcion: number | undefined) {
  return useQuery({
    queryKey: ['asistencias', idInscripcion],
    queryFn: () => asistenciasApi.obtener(idInscripcion!),
    enabled: !!idInscripcion,
    retry: false,
  })
}
