import type { ReactNode } from 'react'
import { CircleAlert, Info } from 'lucide-react'
import styles from './Alert.module.css'

interface Props {
  tipo?: 'error' | 'info' | 'aviso'
  children: ReactNode
}

export function Alert({ tipo = 'info', children }: Props) {
  const Icono = tipo === 'info' ? Info : CircleAlert
  return (
    <div className={`${styles.alerta} ${styles[tipo]}`} role={tipo === 'error' ? 'alert' : 'status'}>
      <Icono size={18} />
      <div>{children}</div>
    </div>
  )
}
