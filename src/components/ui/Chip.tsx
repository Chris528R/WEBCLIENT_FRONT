import type { ReactNode } from 'react'
import type { Tono } from '../../utils/estados'
import styles from './Chip.module.css'

interface Props {
  tono?: Tono
  /** Puntito de color a la izquierda (se usa en estados). */
  punto?: boolean
  children: ReactNode
}

export function Chip({ tono = 'gris', punto = true, children }: Props) {
  return (
    <span className={`${styles.chip} ${styles[tono]}`}>
      {punto && <span className={styles.punto} aria-hidden />}
      {children}
    </span>
  )
}
