import type { ReactNode } from 'react'
import styles from './PageHeader.module.css'

interface Props {
  titulo: string
  subtitulo?: string
  /** Botones a la derecha (ej. "+ Nuevo evento"). */
  acciones?: ReactNode
}

export function PageHeader({ titulo, subtitulo, acciones }: Props) {
  return (
    <header className={styles.encabezado}>
      <div className={styles.textos}>
        <h1>{titulo}</h1>
        {subtitulo && <p className="texto-secundario">{subtitulo}</p>}
      </div>
      {acciones && <div className={styles.acciones}>{acciones}</div>}
    </header>
  )
}
