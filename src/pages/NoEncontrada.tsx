import { Link } from 'react-router-dom'
import styles from './NoEncontrada.module.css'

export default function NoEncontrada() {
  return (
    <div className={styles.pagina}>
      <img src="/logo-icono.png" alt="" width={160} />
      <h1>Página no encontrada</h1>
      <p className="texto-secundario">El catalejo no ve nada por aquí.</p>
      <Link to="/">Volver al inicio</Link>
    </div>
  )
}
