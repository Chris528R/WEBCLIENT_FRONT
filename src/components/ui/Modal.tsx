import { useEffect, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import styles from './Modal.module.css'

interface Props {
  abierto: boolean
  onCerrar: () => void
  titulo?: string
  /** Botones de abajo (Cancelar / Guardar). */
  pie?: ReactNode
  ancho?: number
  children: ReactNode
}

export function Modal({ abierto, onCerrar, titulo, pie, ancho = 480, children }: Props) {
  // Cerrar con Esc
  useEffect(() => {
    if (!abierto) return
    const alPresionar = (e: KeyboardEvent) => e.key === 'Escape' && onCerrar()
    window.addEventListener('keydown', alPresionar)
    return () => window.removeEventListener('keydown', alPresionar)
  }, [abierto, onCerrar])

  if (!abierto) return null

  return createPortal(
    <div className={styles.fondo} onClick={onCerrar}>
      <div
        className={styles.modal}
        style={{ width: ancho }}
        role="dialog"
        aria-modal="true"
        aria-label={titulo}
        onClick={(e) => e.stopPropagation()}
      >
        {titulo && (
          <div className={styles.encabezado}>
            <h2>{titulo}</h2>
            <button className={styles.cerrar} onClick={onCerrar} aria-label="Cerrar">
              <X size={20} />
            </button>
          </div>
        )}
        <div className={styles.cuerpo}>{children}</div>
        {pie && <div className={styles.pie}>{pie}</div>}
      </div>
    </div>,
    document.body,
  )
}
