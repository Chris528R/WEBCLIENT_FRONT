import styles from './Tabs.module.css'

interface Props<T extends string> {
  pestanas: { valor: T; texto: string }[]
  valor: T
  onChange: (valor: T) => void
}

/** Pestañas subrayadas (Inscritos · Reseñas en Pase de lista). */
export function Tabs<T extends string>({ pestanas, valor, onChange }: Props<T>) {
  return (
    <div className={styles.tabs} role="tablist">
      {pestanas.map((p) => (
        <button
          key={p.valor}
          type="button"
          role="tab"
          aria-selected={p.valor === valor}
          className={`${styles.tab} ${p.valor === valor ? styles.activa : ''}`}
          onClick={() => onChange(p.valor)}
        >
          {p.texto}
        </button>
      ))}
    </div>
  )
}
