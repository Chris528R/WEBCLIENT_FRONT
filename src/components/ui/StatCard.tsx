import type { LucideIcon } from 'lucide-react'
import { IconTile, type TonoTile } from './IconTile'
import styles from './StatCard.module.css'

interface Props {
  icono: LucideIcon
  tono: TonoTile
  valor: string | number
  etiqueta: string
  detalle?: string
}

export function StatCard({ icono, tono, valor, etiqueta, detalle }: Props) {
  return (
    <div className={`tarjeta ${styles.stat}`}>
      <IconTile icono={icono} tono={tono} tamano={44} />
      <div className={styles.textos}>
        <strong className={styles.valor}>{valor}</strong>
        <span className="texto-secundario">{etiqueta}</span>
        {detalle && <span className={styles.detalle}>{detalle}</span>}
      </div>
    </div>
  )
}
