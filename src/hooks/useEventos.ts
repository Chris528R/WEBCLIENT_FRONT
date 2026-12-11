import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { eventosApi } from '../api/eventos.api'
import type { EventoRequest, FiltrosEventos } from '../types'
import { queryKeys } from './queryKeys'

export function useEventos(filtros: FiltrosEventos = {}) {
  return useQuery({
    queryKey: queryKeys.eventos(filtros),
    queryFn: () => eventosApi.listar(filtros),
  })
}

export function useEvento(id: number) {
  return useQuery({
    queryKey: queryKeys.evento(id),
    queryFn: () => eventosApi.obtener(id),
    enabled: Number.isFinite(id),
  })
}

function useRefrescarEventos() {
  const queryClient = useQueryClient()
  return () => queryClient.invalidateQueries({ queryKey: ['eventos'] })
}

export function useGuardarEvento() {
  const refrescar = useRefrescarEventos()
  return useMutation({
    mutationFn: ({ id, datos }: { id?: number; datos: EventoRequest }) =>
      id ? eventosApi.actualizar(id, datos) : eventosApi.crear(datos),
    onSuccess: refrescar,
  })
}

export function useEliminarEvento() {
  const refrescar = useRefrescarEventos()
  return useMutation({
    mutationFn: (id: number) => eventosApi.eliminar(id),
    onSuccess: refrescar,
  })
}
