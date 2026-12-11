import styles from './Segmented.module.css'

interface Opcion<T extends string> {
  valor: T
  texto: string
}

interface Props<T extends string> {
  opciones: Opcion<T>[]
  valor: T
  onChange: (valor: T) => void
  /** true = los botones ocupan todo el ancho (como en el formulario de evento). */
  bloque?: boolean
  etiqueta?: string
}

/** Filtro de botones pegados (Todas · Inscrito · Asistido…) y selector de modalidad/dificultad. */
export function Segmented<T extends string>({ opciones, valor, onChange, bloque, etiqueta }: Props<T>) {
  return (
    <div className={`${styles.grupo} ${bloque ? styles.bloque : ''}`} role="radiogroup" aria-label={etiqueta}>
      {opciones.map((o) => (
        <button
          key={o.valor}
          type="button"
          role="radio"
          aria-checked={o.valor === valor}
          className={`${styles.opcion} ${o.valor === valor ? styles.activa : ''}`}
          onClick={() => onChange(o.valor)}
        >
          {o.texto}
        </button>
      ))}
    </div>
  )
}
