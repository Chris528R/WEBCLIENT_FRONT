import { useEffect } from 'react'
import { useBlocker } from 'react-router-dom'
import { ConfirmDialog } from './ConfirmDialog'

/**
 * Pregunta antes de salir de una pantalla con cambios sin guardar:
 * - al navegar dentro de la app (menú, botón Cancelar, flecha de regresar)
 * - al recargar o cerrar la pestaña (aviso del navegador)
 */
export function ConfirmarSalida({ activo }: { activo: boolean }) {
  const blocker = useBlocker(({ currentLocation, nextLocation }) => activo && currentLocation.pathname !== nextLocation.pathname)

  useEffect(() => {
    if (!activo) return
    const avisar = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', avisar)
    return () => window.removeEventListener('beforeunload', avisar)
  }, [activo])

  return (
    <ConfirmDialog
      abierto={blocker.state === 'blocked'}
      peligro
      titulo="¿Salir sin guardar?"
      mensaje="Tienes cambios que no has guardado. Si sales ahora se van a perder."
      textoConfirmar="Salir sin guardar"
      textoCancelar="Seguir editando"
      onConfirmar={() => blocker.proceed?.()}
      onCancelar={() => blocker.reset?.()}
    />
  )
}
