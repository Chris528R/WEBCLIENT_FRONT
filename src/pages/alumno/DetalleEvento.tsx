import { useLocation, useParams } from 'react-router-dom'
import { Award, CalendarDays, Clock, MapPin, Monitor, Signal, Tag } from 'lucide-react'
import { mensajeDeError } from '../../api/client'
import { EventBanner } from '../../components/eventos/EventBanner'
import { Alert } from '../../components/ui/Alert'
import { BackLink } from '../../components/ui/BackLink'
import { Chip } from '../../components/ui/Chip'
import { IconTile } from '../../components/ui/IconTile'
import { Spinner } from '../../components/ui/Spinner'
import { useEvento } from '../../hooks/useEventos'
import { useMisInscripciones } from '../../hooks/useInscripciones'
import { DIFICULTAD, ESTADO_EVENTO, MODALIDAD } from '../../utils/estados'
import { formatFecha, formatHora } from '../../utils/fechas'
import { estadoAlumno, inscripcionActiva } from '../../utils/inscripciones'
import { AccionInscripcion } from './detalle/AccionInscripcion'
import { ConstanciaCard } from './detalle/ConstanciaCard'
import { EvidenciasCard } from './detalle/EvidenciasCard'
import { ResenasCard } from './detalle/ResenasCard'
import styles from './detalle/Detalle.module.css'

/**
 * Pantallas 05a, 05b y 05c en un solo componente.
 * El estado del alumno (no inscrito / inscrito / asistió) sale de GET /inscripciones/usuario/{id}.
 */
export default function DetalleEvento() {
  const id = Number(useParams().id)
  const desdeInscripciones = (useLocation().state as { desde?: string } | null)?.desde === 'inscripciones'
  const { data: evento, isPending, error } = useEvento(id)
  const { data: inscripciones } = useMisInscripciones()

  const volver = desdeInscripciones ? (
    <BackLink to="/mis-inscripciones" texto="Volver a mis inscripciones" />
  ) : (
    <BackLink to="/eventos" texto="Volver a eventos" />
  )

  if (isPending) return <>{volver}<Spinner texto="Cargando evento…" /></>
  if (error || !evento) return <>{volver}<Alert tipo="error">{mensajeDeError(error)}</Alert></>

  const inscripcion = inscripcionActiva(inscripciones, evento.id)
  const estado = estadoAlumno(inscripcion)
  const etiquetaEstado = ESTADO_EVENTO[evento.estado]

  const datos = [
    { icono: CalendarDays, etiqueta: 'Inicio', valor: `${formatFecha(evento.fechaInicio)}, ${formatHora(evento.fechaInicio)}` },
    { icono: Clock, etiqueta: 'Fin', valor: `${formatFecha(evento.fechaFin)}, ${formatHora(evento.fechaFin)}` },
    { icono: MapPin, etiqueta: 'Lugar', valor: evento.lugar ?? 'Por definir' },
    { icono: Monitor, etiqueta: 'Modalidad', valor: MODALIDAD[evento.modalidad] },
    { icono: Signal, etiqueta: 'Dificultad', valor: DIFICULTAD[evento.dificultad] },
  ]

  return (
    <>
      {volver}
      <EventBanner evento={evento} />

      <div className={styles.columnas}>
        <div className={styles.principal}>
          <section className="tarjeta">
            <div className={styles.seccion}>
              <h2>Acerca del evento</h2>
              <p className={`texto-secundario ${styles.descripcion}`}>
                {evento.descripcion || 'El organizador todavía no agrega una descripción.'}
              </p>
              <div className={styles.datos}>
                {datos.map((d) => (
                  <div key={d.etiqueta} className={styles.dato}>
                    <IconTile icono={d.icono} tono="gris" />
                    <div>
                      <span className={styles.datoEtiqueta}>{d.etiqueta}</span>
                      <strong>{d.valor}</strong>
                    </div>
                  </div>
                ))}
                <div className={styles.dato}>
                  <IconTile icono={Tag} tono="gris" />
                  <div>
                    <span className={styles.datoEtiqueta}>Estado</span>
                    <Chip tono={etiquetaEstado.tono}>{etiquetaEstado.texto}</Chip>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {evento.insignias.length > 0 && (
            <section className="tarjeta">
              <div className={styles.seccion}>
                <div className={styles.cabecera}>
                  <h2>Insignias que otorga</h2>
                  <span className="texto-secundario">Se entregan al registrar tu asistencia</span>
                </div>
                <div className={styles.insignias}>
                  {evento.insignias.map((i) => (
                    <div key={i.id} className={styles.insignia}>
                      <IconTile icono={Award} tono="oroSolido" tamano={48} redondo />
                      <div className={styles.insigniaTexto}>
                        <strong>{i.nombre}</strong>
                        {i.descripcion && <span className="texto-secundario">{i.descripcion}</span>}
                      </div>
                      <Chip tono="oro" punto={false}>+{i.puntos} pts</Chip>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}

          <ResenasCard evento={evento} puedeResenar={estado === 'asistio'} />
        </div>

        <aside className={styles.lateral}>
          <AccionInscripcion evento={evento} inscripcion={inscripcion} />
          {inscripcion?.asistenciaRegistrada && <ConstanciaCard idInscripcion={inscripcion.id} />}
          {inscripcion && <EvidenciasCard idInscripcion={inscripcion.id} />}
        </aside>
      </div>
    </>
  )
}
