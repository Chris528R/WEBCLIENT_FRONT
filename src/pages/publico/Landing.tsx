import { Link } from 'react-router-dom'
import { Award, CalendarDays, CircleCheck, Search, type LucideIcon } from 'lucide-react'
import { Chip } from '../../components/ui/Chip'
import { IconTile } from '../../components/ui/IconTile'
import { Logo } from '../../components/ui/Logo'
import boton from '../../components/ui/Button.module.css'
import styles from './Landing.module.css'

const PASOS: { icono: LucideIcon; titulo: string; texto: string }[] = [
  { icono: Search, titulo: 'Encuentra un evento', texto: 'Filtra por categoría, modalidad o dificultad y revisa los cupos disponibles.' },
  { icono: CalendarDays, titulo: 'Inscríbete y asiste', texto: 'Aparta tu lugar; el organizador registra tu asistencia el día del evento.' },
  { icono: Award, titulo: 'Gana insignias', texto: 'Suma puntos, sube evidencias y deja tu reseña del evento.' },
]

/** Pantalla 01 */
export default function Landing() {
  return (
    <div className={styles.pagina}>
      <header className={styles.nav}>
        <Logo />
        <nav className={styles.enlaces}>
          <a href="#como-funciona">Cómo funciona</a>
          <Link to="/login" className={`${boton.boton} ${boton.secundario} ${boton.m}`}>
            Iniciar sesión
          </Link>
          <Link to="/registro" className={`${boton.boton} ${boton.primario} ${boton.m}`}>
            Crear cuenta
          </Link>
        </nav>
      </header>

      <section className={styles.hero}>
        <div className={styles.texto}>
          <Chip tono="teal">ESCOM · IPN</Chip>
          <h1 className={styles.titulo}>Encuentra, asiste y colecciona insignias en los eventos de tu escuela</h1>
          <p className={styles.bajada}>
            BitAcora reúne los talleres, conferencias y concursos estudiantiles en un solo lugar. Inscríbete en segundos,
            registra tu asistencia y gana puntos por participar.
          </p>
          <div className={styles.botones}>
            <Link to="/registro" className={`${boton.boton} ${boton.acento} ${boton.m}`}>
              Explorar eventos
            </Link>
            <Link to="/login" className={`${boton.boton} ${boton.secundario} ${boton.m}`}>
              Ya tengo cuenta
            </Link>
          </div>
          <ul className={styles.ventajas}>
            {['Inscripción en un clic', 'Asistencia registrada', 'Insignias y puntos'].map((v) => (
              <li key={v}>
                <CircleCheck size={18} /> {v}
              </li>
            ))}
          </ul>
        </div>

        <div className={styles.arte}>
          <img src="/logo-icono.png" alt="Mascota de BitAcora" />
          <div className={styles.flotante}>
            <IconTile icono={Award} tono="oro" tamano={44} redondo />
            <div>
              <strong>¡Insignia obtenida!</strong>
              <span>Primer evento · +50 pts</span>
            </div>
          </div>
        </div>
      </section>

      <section id="como-funciona" className={styles.como}>
        <div className={styles.comoTitulo}>
          <h1>Cómo funciona</h1>
          <p className="texto-secundario">Tres pasos para llevar tu bitácora de eventos.</p>
        </div>
        <div className={styles.pasos}>
          {PASOS.map((p, i) => (
            <article key={p.titulo} className={styles.paso}>
              <div className={styles.pasoCabecera}>
                <IconTile icono={p.icono} tono="teal" tamano={48} />
                <span className="overline" style={{ color: 'var(--teal-700)' }}>
                  Paso {i + 1}
                </span>
              </div>
              <h2>{p.titulo}</h2>
              <p className="texto-secundario">{p.texto}</p>
            </article>
          ))}
        </div>
      </section>

      <footer className={styles.pie}>
        <span>BitAcora · Sistema de gestión, bitácora y gamificación de eventos estudiantiles</span>
        <span>ESCOM · IPN · 2026</span>
      </footer>
    </div>
  )
}
