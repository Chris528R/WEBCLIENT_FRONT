import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { inscripcionesApi } from '../api/inscripciones.api'
import { useAuth } from '../auth/useAuth'
import { queryKeys } from './queryKeys'

/** Inscripciones del alumno con sesión (Mis inscripciones y botón Inscribirme/Cancelar). */
export function useMisInscripciones() {
  const { usuario } = useAuth()
  const id = usuario?.id ?? 0
  return useQuery({
    queryKey: queryKeys.inscripcionesUsuario(id),
    queryFn: () => inscripcionesApi.porUsuario(id),
    enabled: !!usuario,
  })
}

/** Inscritos de un evento (pase de lista). Endpoint nuevo del backend. */
export function useInscripcionesEvento(idEvento: number) {
  return useQuery({
    queryKey: queryKeys.inscripcionesEvento(idEvento),
    queryFn: () => inscripcionesApi.porEvento(idEvento),
    enabled: Number.isFinite(idEvento),
    retry: false,
  })
}

function useRefrescar() {
  const queryClient = useQueryClient()
  return () => {
    queryClient.invalidateQueries({ queryKey: ['inscripciones'] })
    queryClient.invalidateQueries({ queryKey: ['eventos'] })
  }
}

export function useInscribir() {
  const { usuario } = useAuth()
  const refrescar = useRefrescar()
  return useMutation({
    mutationFn: (idEvento: number) =>
      inscripcionesApi.inscribir({ idUsuario: usuario!.id, idEvento }),
    onSuccess: refrescar,
  })
}

export function useCancelarInscripcion() {
  const refrescar = useRefrescar()
  return useMutation({
    mutationFn: (idInscripcion: number) => inscripcionesApi.cancelar(idInscripcion),
    onSuccess: refrescar,
  })
}
