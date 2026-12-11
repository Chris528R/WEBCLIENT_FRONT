import type { ComponentProps } from 'react'
import styles from './Button.module.css'

export type VarianteBoton = 'primario' | 'acento' | 'secundario' | 'peligro' | 'fantasma'

interface Props extends ComponentProps<'button'> {
  variante?: VarianteBoton
  tamano?: 'm' | 's'
  /** Ocupa todo el ancho disponible. */
  bloque?: boolean
  cargando?: boolean
}

export function Button({
  variante = 'primario',
  tamano = 'm',
  bloque = false,
  cargando = false,
  disabled,
  className = '',
  children,
  type = 'button',
  ...props
}: Props) {
  const clases = [
    styles.boton,
    styles[variante],
    styles[tamano],
    bloque ? styles.bloque : '',
    className,
  ].join(' ')

  return (
    <button type={type} className={clases} disabled={disabled || cargando} {...props}>
      {cargando && <span className={styles.spinner} aria-hidden />}
      {children}
    </button>
  )
}
