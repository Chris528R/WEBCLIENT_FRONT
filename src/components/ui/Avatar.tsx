import { iniciales } from '../../utils/texto'
import styles from './Avatar.module.css'

interface Props {
  /** Nombre completo ("Ana López") o nombre y apellido por separado. */
  nombre: string
  apellido?: string
  tamano?: number
  tono?: 'navy' | 'teal'
}

export function Avatar({ nombre, apellido, tamano = 36, tono = 'navy' }: Props) {
  const [n, a] = apellido !== undefined ? [nombre, apellido] : [nombre, nombre.split(' ')[1] ?? '']
  return (
    <span
      className={`${styles.avatar} ${styles[tono]}`}
      style={{ width: tamano, height: tamano, fontSize: Math.max(11, tamano * 0.32) }}
      aria-hidden
    >
      {iniciales(n, a)}
    </span>
  )
}
