import { Navigate, Outlet } from 'react-router-dom'
import { Spinner } from '../components/ui/Spinner'
import { rutaInicio } from '../utils/rutas'
import { useAuth } from './useAuth'

/** Para /login y /registro: si ya hay sesión, manda al inicio de su rol. */
export function RedirectIfAuth() {
  const { usuario, cargando } = useAuth()
  if (cargando) return <Spinner />
  if (usuario) return <Navigate to={rutaInicio(usuario.rol)} replace />
  return <Outlet />
}
