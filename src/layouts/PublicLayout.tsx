import { Outlet } from 'react-router-dom'

/** Layout de las páginas públicas (landing, login, registro). Sin menú lateral. */
export function PublicLayout() {
  return <Outlet />
}
