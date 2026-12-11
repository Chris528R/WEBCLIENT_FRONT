import styles from './Logo.module.css'

interface Props {
  /** "claro" para fondos blancos, "oscuro" para fondos navy/teal. */
  variante?: 'claro' | 'oscuro'
  tamano?: number
}

export function Logo({ variante = 'claro', tamano = 40 }: Props) {
  return (
    <span className={styles.logo}>
      <img src="/logo-icono.png" alt="" width={tamano} height={tamano} className={styles.icono} />
      <span className={`${styles.texto} ${styles[variante]}`} style={{ fontSize: tamano * 0.6 }}>
        <span className={styles.bit}>Bit</span>
        <span className={styles.acora}>Acora</span>
      </span>
    </span>
  )
}
