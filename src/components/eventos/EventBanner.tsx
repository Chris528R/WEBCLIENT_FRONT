import { CalendarDays, MapPin, Monitor } from 'lucide-react'
import type { Evento } from '../../types'
import { MODALIDAD } from '../../utils/estados'
import { formatRango } from '../../utils/fechas'
import { Chip } from '../ui/Chip'
import styles from './EventBanner.module.css'

/** Portada del detalle del evento: categorías, nombre, fecha, lugar y modalidad. */
export function EventBanner({ evento }: { evento: Evento }) {
  return (
    <section className={styles.portada}>
      <img src="/logo-icono.png" alt="" className={styles.marcaAgua} />
      {evento.categorias.length > 0 && (
        <div className={styles.chips}>
          {evento.categorias.map((c) => (
            <Chip key={c.id} tono="navy" punto={false}>
              {c.nombre}
            </Chip>
          ))}
        </div>
      )}
      <h1 className={styles.titulo}>{evento.nombre}</h1>
      <ul className={styles.meta}>
        <li>
          <CalendarDays size={18} />
          {formatRango(evento.fechaInicio, evento.fechaFin)}
        </li>
        {evento.lugar && (
          <li>
            <MapPin size={18} />
            {evento.lugar}
          </li>
        )}
        <li>
          <Monitor size={18} />
          {MODALIDAD[evento.modalidad]}
        </li>
      </ul>
    </section>
  )
}
