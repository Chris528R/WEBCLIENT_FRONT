import { Link } from 'react-router-dom'
import { CalendarDays, MapPin, Monitor } from 'lucide-react'
import type { Evento } from '../../types'
import { DIFICULTAD, ESTADO_EVENTO, MODALIDAD } from '../../utils/estados'
import { formatRango } from '../../utils/fechas'
import { Chip } from '../ui/Chip'
import { ProgressBar } from '../ui/ProgressBar'
import boton from '../ui/Button.module.css'
import styles from './EventCard.module.css'

/** Tarjeta de evento de Inicio (componente "Tarjeta/Evento" de Figma). */
export function EventCard({ evento }: { evento: Evento }) {
  const estado = ESTADO_EVENTO[evento.estado]
  const lleno = evento.cuposDisponibles <= 0

  return (
    <article className={styles.tarjeta}>
      <div className={styles.portada}>
        {evento.categorias[0] && (
          <Chip tono="navy" punto={false}>
            {evento.categorias[0].nombre}
          </Chip>
        )}
        <img src="/logo-icono.png" alt="" className={styles.marcaAgua} />
      </div>

      <div className={styles.contenido}>
        <div className={styles.chips}>
          <Chip tono={estado.tono}>{estado.texto}</Chip>
          <Chip punto={false}>{DIFICULTAD[evento.dificultad]}</Chip>
        </div>

        <h3>{evento.nombre}</h3>
        {evento.descripcion && <p className={styles.descripcion}>{evento.descripcion}</p>}

        <ul className={styles.meta}>
          <li>
            <CalendarDays size={16} />
            {formatRango(evento.fechaInicio, evento.fechaFin)}
          </li>
          {evento.lugar && (
            <li>
              <MapPin size={16} />
              {evento.lugar}
            </li>
          )}
          <li>
            <Monitor size={16} />
            {MODALIDAD[evento.modalidad]}
          </li>
        </ul>

        <div className={styles.cupo}>
          <div className={styles.cupoTexto}>
            <span>Cupos</span>
            <strong className={lleno ? styles.lleno : ''}>
              {evento.inscritos} / {evento.cupo}
            </strong>
          </div>
          <ProgressBar valor={evento.inscritos} max={evento.cupo} />
        </div>

        <Link to={`/eventos/${evento.id}`} className={`${boton.boton} ${boton.secundario} ${boton.m} ${boton.bloque}`}>
          {lleno ? 'Cupo lleno · Ver detalles' : 'Ver detalles'}
        </Link>
      </div>
    </article>
  )
}
