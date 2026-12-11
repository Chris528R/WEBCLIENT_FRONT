import { Star } from 'lucide-react'
import styles from './Stars.module.css'

interface Props {
  valor: number
  tamano?: number
  /** Si se pasa, las estrellas se pueden elegir (formulario de reseña). */
  onChange?: (valor: number) => void
}

export function Stars({ valor, tamano = 16, onChange }: Props) {
  return (
    <div className={styles.estrellas} role={onChange ? 'radiogroup' : 'img'} aria-label={`${valor} de 5`}>
      {[1, 2, 3, 4, 5].map((n) => {
        const llena = n <= Math.round(valor)
        const icono = (
          <Star
            size={tamano}
            className={llena ? styles.llena : styles.vacia}
            fill={llena ? 'currentColor' : 'none'}
          />
        )
        return onChange ? (
          <button
            key={n}
            type="button"
            className={styles.boton}
            onClick={() => onChange(n)}
            role="radio"
            aria-checked={n === valor}
            aria-label={`${n} estrellas`}
          >
            {icono}
          </button>
        ) : (
          <span key={n}>{icono}</span>
        )
      })}
    </div>
  )
}
