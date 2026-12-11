import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import styles from './BackLink.module.css'

export function BackLink({ to, texto }: { to: string; texto: string }) {
  return (
    <Link to={to} className={styles.volver}>
      <ArrowLeft size={16} />
      {texto}
    </Link>
  )
}
