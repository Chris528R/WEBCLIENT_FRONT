import type { LucideIcon } from 'lucide-react'
import styles from './IconTile.module.css'

export type TonoTile = 'teal' | 'navy' | 'oro' | 'oroSolido' | 'verde' | 'ambar' | 'rojo' | 'gris'

interface Props {
  icono: LucideIcon
  tono?: TonoTile
  tamano?: number
  redondo?: boolean
}

/** Cuadrito de color con un ícono (estadísticas, insignias, datos del evento). */
export function IconTile({ icono: Icono, tono = 'teal', tamano = 40, redondo = false }: Props) {
  return (
    <span
      className={`${styles.tile} ${styles[tono]}`}
      style={{ width: tamano, height: tamano, borderRadius: redondo ? '50%' : Math.round(tamano * 0.3) }}
      aria-hidden
    >
      <Icono size={Math.round(tamano * 0.5)} />
    </span>
  )
}
