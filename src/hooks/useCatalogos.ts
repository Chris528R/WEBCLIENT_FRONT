import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { categoriasApi } from '../api/categorias.api'
import { insigniasApi } from '../api/insignias.api'
import type { CategoriaRequest, InsigniaRequest } from '../types'
import { queryKeys } from './queryKeys'

export function useCategorias() {
  return useQuery({ queryKey: queryKeys.categorias, queryFn: categoriasApi.listar })
}

export function useInsignias() {
  return useQuery({ queryKey: queryKeys.insignias, queryFn: insigniasApi.listar })
}

export function useGuardarCategoria() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, datos }: { id?: number; datos: CategoriaRequest }) =>
      id ? categoriasApi.actualizar(id, datos) : categoriasApi.crear(datos),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.categorias }),
  })
}

export function useEliminarCategoria() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => categoriasApi.eliminar(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.categorias }),
  })
}

export function useGuardarInsignia() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, datos }: { id?: number; datos: InsigniaRequest }) =>
      id ? insigniasApi.actualizar(id, datos) : insigniasApi.crear(datos),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.insignias }),
  })
}

export function useEliminarInsignia() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => insigniasApi.eliminar(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.insignias }),
  })
}
