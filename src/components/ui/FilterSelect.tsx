import type { ComponentProps } from 'react'
import styles from './FilterSelect.module.css'

/** Select con forma de botón para las barras de filtros (Categoría, Modalidad…). */
export function FilterSelect({ className = '', ...props }: ComponentProps<'select'>) {
  return <select className={`${styles.filtro} ${className}`} {...props} />
}
