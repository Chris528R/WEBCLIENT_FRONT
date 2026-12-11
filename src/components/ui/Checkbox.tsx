import { Check } from 'lucide-react'
import styles from './Checkbox.module.css'

/** Casilla visual (sin input); el contenedor que la usa maneja el clic. */
export function Checkbox({ marcada }: { marcada: boolean }) {
  return (
    <span className={`${styles.casilla} ${marcada ? styles.marcada : ''}`} aria-hidden>
      {marcada && <Check size={14} strokeWidth={3} />}
    </span>
  )
}
