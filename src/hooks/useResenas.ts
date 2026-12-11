import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { resenasApi } from '../api/resenas.api'
import type { ResenaRequest } from '../types'
import { queryKeys } from './queryKeys'

export function useResenasEvento(idEvento: number) {
  return useQuery({
    queryKey: queryKeys.resenasEvento(idEvento),
    queryFn: () => resenasApi.porEvento(idEvento),
    enabled: Number.isFinite(idEvento),
  })
}

export function useCrearResena() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (datos: ResenaRequest) => resenasApi.crear(datos),
    onSuccess: (_r, datos) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.resenasEvento(datos.idEvento) })
      queryClient.invalidateQueries({ queryKey: ['eventos'] })
    },
  })
}
