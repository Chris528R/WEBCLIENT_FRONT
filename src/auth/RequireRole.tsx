import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { Spinner } from '../components/ui/Spinner'
import type { Rol } from '../types'
import { rutaInicio } from '../utils/rutas'
import { useAuth } from './useAuth'

/** Protege un grupo de rutas: sin sesión → /login; con otro rol → su propio inicio. */
export function RequireRole({ roles }: { roles: Rol[] }) {
  const { usuario, cargando } = useAuth()
  const location = useLocation()

  if (cargando) return <Spinner texto="Recuperando tu sesión…" />
  if (!usuario) return <Navigate to="/login" replace state={{ desde: location.pathname }} />
  if (!roles.includes(usuario.rol)) return <Navigate to={rutaInicio(usuario.rol)} replace />
  return <Outlet />
}
