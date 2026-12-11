import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import { IconTile } from './IconTile'
import styles from './EmptyState.module.css'

interface Props {
  icono: LucideIcon
  titulo: string
  texto?: string
  accion?: ReactNode
}

export function EmptyState({ icono, titulo, texto, accion }: Props) {
  return (
    <div className={`tarjeta ${styles.vacio}`}>
      <IconTile icono={icono} tono="teal" tamano={52} redondo />
      <h3>{titulo}</h3>
      {texto && <p className="texto-secundario">{texto}</p>}
      {accion}
    </div>
  )
}
