import type { Usuario } from '../types'

// Guarda la sesión en localStorage para que sobreviva a recargar la página.
const TOKEN_KEY = 'bitacora.token'
const DEMO_USER_KEY = 'bitacora.demoUsuario'

/** Token especial del modo demo (solo en desarrollo, sin backend de login). */
export const DEMO_TOKEN = 'demo'

function leer(key: string): string | null {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

function escribir(key: string, value: string | null) {
  try {
    if (value === null) localStorage.removeItem(key)
    else localStorage.setItem(key, value)
  } catch {
    // Navegación privada o almacenamiento bloqueado: la sesión dura solo esta pestaña.
  }
}

export const session = {
  getToken: () => leer(TOKEN_KEY),
  setToken: (token: string) => escribir(TOKEN_KEY, token),
  getDemoUsuario: (): Usuario | null => {
    const raw = leer(DEMO_USER_KEY)
    if (!raw) return null
    try {
      return JSON.parse(raw) as Usuario
    } catch {
      return null
    }
  },
  setDemoUsuario: (u: Usuario) => escribir(DEMO_USER_KEY, JSON.stringify(u)),
  clear: () => {
    escribir(TOKEN_KEY, null)
    escribir(DEMO_USER_KEY, null)
  },
}
