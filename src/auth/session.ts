// Guarda el token en localStorage para que la sesión sobreviva a recargar la página.
const TOKEN_KEY = 'bitacora.token'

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
  clear: () => {
    escribir(TOKEN_KEY, null)
    // Limpia lo que dejó el antiguo modo demo, si existe.
    escribir('bitacora.demoUsuario', null)
  },
}
