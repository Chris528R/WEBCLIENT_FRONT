import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { authApi } from '../api/auth.api'
import { setOnUnauthorized } from '../api/client'
import { queryKeys } from '../hooks/queryKeys'
import type { LoginRequest, RegistroRequest, Usuario } from '../types'
import { AuthContext, type AuthContextValue } from './AuthContext'
import { session } from './session'

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const [token, setToken] = useState<string | null>(() => session.getToken())

  // Si hay token guardado, pregunta al backend de quién es (GET /auth/me).
  const meQuery = useQuery({
    queryKey: queryKeys.me,
    queryFn: authApi.me,
    enabled: !!token,
    retry: false,
    staleTime: Infinity,
  })

  const usuario = token ? (meQuery.data ?? null) : null
  const cargando = !!token && meQuery.isPending

  const guardarSesion = useCallback(
    (nuevoToken: string, u: Usuario) => {
      session.setToken(nuevoToken)
      queryClient.setQueryData(queryKeys.me, u)
      setToken(nuevoToken)
      return u
    },
    [queryClient],
  )

  const login = useCallback(
    async (datos: LoginRequest) => {
      const r = await authApi.login(datos)
      return guardarSesion(r.token, r.usuario)
    },
    [guardarSesion],
  )

  const registro = useCallback(
    async (datos: RegistroRequest) => {
      const r = await authApi.registro(datos)
      return guardarSesion(r.token, r.usuario)
    },
    [guardarSesion],
  )

  const logout = useCallback(() => {
    session.clear()
    setToken(null)
    queryClient.clear()
  }, [queryClient])

  // Si el backend responde 401 (token vencido o inválido), se cierra la sesión.
  useEffect(() => {
    setOnUnauthorized(logout)
    return () => setOnUnauthorized(null)
  }, [logout])

  const value = useMemo<AuthContextValue>(
    () => ({ usuario, cargando, login, registro, logout }),
    [usuario, cargando, login, registro, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
