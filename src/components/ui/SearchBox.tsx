import { Search } from 'lucide-react'
import styles from './SearchBox.module.css'

interface Props {
  valor: string
  onChange: (valor: string) => void
  placeholder?: string
  ancho?: number
}

export function SearchBox({ valor, onChange, placeholder = 'Buscar…', ancho = 320 }: Props) {
  return (
    <label className={styles.caja} style={{ width: ancho }}>
      <Search size={18} />
      <input
        type="search"
        value={valor}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
      />
    </label>
  )
}
