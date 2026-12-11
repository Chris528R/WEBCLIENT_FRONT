import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { authApi } from '../api/auth.api'
import { setOnUnauthorized } from '../api/client'
import { queryKeys } from '../hooks/queryKeys'
import type { LoginRequest, RegistroRequest, Rol, Usuario } from '../types'
import { AuthContext, type AuthContextValue } from './AuthContext'
import { DEMO_TOKEN, session } from './session'

const USUARIOS_DEMO: Record<Rol, Usuario> = {
  ALUMNO: {
    id: 1,
    nombre: 'Luca',
    apellido: 'Barcenas',
    correo: 'lbarcenasp2000@alumno.ipn.mx',
    rol: 'ALUMNO',
    fechaRegistro: '2026-12-09',
  },
  ORGANIZADOR: {
    id: 2,
    nombre: 'Christopher',
    apellido: 'Rodríguez',
    correo: 'organizador@escom.ipn.mx',
    rol: 'ORGANIZADOR',
    fechaRegistro: '2026-12-09',
  },
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const [token, setToken] = useState<string | null>(() => session.getToken())
  const [usuarioDemo, setUsuarioDemo] = useState<Usuario | null>(() => session.getDemoUsuario())
  const esDemo = token === DEMO_TOKEN

  // Si hay token guardado, pregunta al backend de quién es (GET /auth/me).
  const meQuery = useQuery({
    queryKey: queryKeys.me,
    queryFn: authApi.me,
    enabled: !!token && !esDemo,
    retry: false,
    staleTime: Infinity,
  })

  const usuario = esDemo ? usuarioDemo : (meQuery.data ?? null)
  const cargando = !!token && !esDemo && meQuery.isPending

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
    setUsuarioDemo(null)
    queryClient.clear()
  }, [queryClient])

  const entrarDemo = useCallback((rol: Rol) => {
    const u = USUARIOS_DEMO[rol]
    session.setToken(DEMO_TOKEN)
    session.setDemoUsuario(u)
    setUsuarioDemo(u)
    setToken(DEMO_TOKEN)
  }, [])

  // Si el backend responde 401 (token vencido), se cierra la sesión.
  useEffect(() => {
    if (esDemo) return
    setOnUnauthorized(logout)
    return () => setOnUnauthorized(null)
  }, [logout, esDemo])

  const value = useMemo<AuthContextValue>(
    () => ({ usuario, cargando, login, registro, logout, entrarDemo }),
    [usuario, cargando, login, registro, logout, entrarDemo],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
