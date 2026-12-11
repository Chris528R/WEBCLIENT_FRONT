import styles from './Spinner.module.css'

export function Spinner({ texto = 'Cargando…' }: { texto?: string }) {
  return (
    <div className={styles.contenedor} role="status">
      <span className={styles.spinner} aria-hidden />
      <span className="texto-secundario">{texto}</span>
    </div>
  )
}
