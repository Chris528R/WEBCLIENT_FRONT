import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { usuariosApi } from '../api/usuarios.api'
import type { UsuarioRequest } from '../types'
import { queryKeys } from './queryKeys'

/** Puntos e insignias del usuario (endpoint nuevo GET /usuarios/{id}/insignias). */
export function useInsigniasUsuario(idUsuario: number | undefined) {
  return useQuery({
    queryKey: queryKeys.insigniasUsuario(idUsuario ?? 0),
    queryFn: () => usuariosApi.insignias(idUsuario!),
    enabled: !!idUsuario,
    retry: false,
  })
}

export function useActualizarUsuario() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, datos }: { id: number; datos: UsuarioRequest }) => usuariosApi.actualizar(id, datos),
    onSuccess: (usuario) => queryClient.setQueryData(queryKeys.me, usuario),
  })
}
