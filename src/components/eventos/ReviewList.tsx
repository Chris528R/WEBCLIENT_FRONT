import type { Resena } from '../../types'
import { Avatar } from '../ui/Avatar'
import { Stars } from '../ui/Stars'
import styles from './ReviewList.module.css'

export function ReviewList({ resenas }: { resenas: Resena[] }) {
  if (resenas.length === 0) {
    return <p className="texto-secundario">Todavía no hay reseñas de este evento.</p>
  }
  return (
    <ul className={styles.lista}>
      {resenas.map((r) => (
        <li key={`${r.idUsuario}-${r.idEvento}`} className={styles.resena}>
          <Avatar nombre={r.nombreUsuario} tamano={40} />
          <div className={styles.cuerpo}>
            <div className={styles.cabecera}>
              <strong>{r.nombreUsuario}</strong>
              <Stars valor={r.calificacion} tamano={14} />
            </div>
            {r.comentario && <p className="texto-secundario">{r.comentario}</p>}
          </div>
        </li>
      ))}
    </ul>
  )
}

