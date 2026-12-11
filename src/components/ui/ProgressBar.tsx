import styles from './ProgressBar.module.css'

interface Props {
  valor: number
  max: number
  /** Grosor en px */
  alto?: number
}

/** Barra de cupos: teal normal, ámbar arriba del 85 %, roja cuando se llena. */
export function ProgressBar({ valor, max, alto = 6 }: Props) {
  const proporcion = max > 0 ? Math.min(valor / max, 1) : 0
  const color = proporcion >= 1 ? styles.lleno : proporcion > 0.85 ? styles.casi : styles.normal
  return (
    <div className={styles.barra} style={{ height: alto }} role="progressbar" aria-valuenow={valor} aria-valuemax={max}>
      <div className={`${styles.relleno} ${color}`} style={{ width: `${proporcion * 100}%` }} />
    </div>
  )
}
