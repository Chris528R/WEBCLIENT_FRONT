import type { Rol } from '../types'

/** Pantalla a la que se llega después de iniciar sesión, según el rol. */
export function rutaInicio(rol: Rol): string {
  return rol === 'ORGANIZADOR' ? '/organizador' : '/eventos'
}
