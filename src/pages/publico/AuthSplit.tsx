import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { Logo } from '../../components/ui/Logo'
import styles from './AuthSplit.module.css'

interface Props {
  titulo: string
  subtitulo: string
  children: ReactNode
}

/** Diseño de dos columnas de Login y Registro (panel de marca + formulario). */
export function AuthSplit({ titulo, subtitulo, children }: Props) {
  return (
    <div className={styles.pantalla}>
      <aside className={styles.panel}>
        <Logo variante="oscuro" tamano={40} />
        <div className={styles.mensaje}>
          <img src="/logo-icono.png" alt="" className={styles.ilustracion} />
          <h1>Tu bitácora de eventos estudiantiles</h1>
          <p>Inscríbete, registra tu asistencia y colecciona insignias por cada evento al que vas.</p>
        </div>
        <span className="overline">ESCOM · IPN</span>
      </aside>

      <main className={styles.lado}>
        <div className={styles.formulario}>
          <Link to="/" className={styles.volver}>
            <ArrowLeft size={16} /> Volver al inicio
          </Link>
          <div className={styles.encabezado}>
            <h1>{titulo}</h1>
            <p className="texto-secundario">{subtitulo}</p>
          </div>
          {children}
        </div>
      </main>
    </div>
  )
}
