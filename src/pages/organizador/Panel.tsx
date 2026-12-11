import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useQueries } from '@tanstack/react-query'
import { CalendarDays, CirclePlay, FilePen, Users } from 'lucide-react'
import { resenasApi } from '../../api/resenas.api'
import { mensajeDeError } from '../../api/client'
import { useAuth } from '../../auth/useAuth'
import { ReviewList } from '../../components/eventos/ReviewList'
import { Alert } from '../../components/ui/Alert'
import { Chip } from '../../components/ui/Chip'
import { PageHeader } from '../../components/ui/PageHeader'
import { ProgressBar } from '../../components/ui/ProgressBar'
import { Spinner } from '../../components/ui/Spinner'
import { StatCard } from '../../components/ui/StatCard'
import { useEventos } from '../../hooks/useEventos'
import { queryKeys } from '../../hooks/queryKeys'
import { ESTADO_EVENTO } from '../../utils/estados'
import { formatFecha, formatHora } from '../../utils/fechas'
import boton from '../../components/ui/Button.module.css'
import styles from './Panel.module.css'

/** Pantalla 08. Todo se calcula con GET /eventos y GET /resenas/evento/{id}. */
export default function Panel() {
  const { usuario } = useAuth()
  const { data: eventos = [], isPending, error } = useEventos()

  const proximos = useMemo(() => {
    const ahora = new Date().toISOString().slice(0, 19)
    return eventos
      .filter((e) => (e.estado === 'PUBLICADO' || e.estado === 'EN_CURSO') && e.fechaFin >= ahora)
      .sort((a, b) => a.fechaInicio.localeCompare(b.fechaInicio))
      .slice(0, 5)
  }, [eventos])

  // Reseñas de los 5 eventos más recientes que ya empezaron.
  const conResenas = useMemo(
    () =>
      eventos
        .filter((e) => e.estado !== 'BORRADOR')
        .sort((a, b) => b.fechaInicio.localeCompare(a.fechaInicio))
        .slice(0, 5),
    [eventos],
  )
  const resenasQ = useQueries({
    queries: conResenas.map((e) => ({
      queryKey: queryKeys.resenasEvento(e.id),
      queryFn: () => resenasApi.porEvento(e.id),
    })),
  })
  const resenas = resenasQ.flatMap((q) => q.data ?? []).slice(0, 4)

  const cuenta = (estado: string) => eventos.filter((e) => e.estado === estado).length
  const inscripciones = eventos.reduce((s, e) => s + e.inscritos, 0)

  return (
    <>
      <PageHeader
        titulo={`Hola, ${usuario?.nombre ?? ''}`}
        subtitulo="Este es el resumen de tus eventos."
        acciones={
          <Link to="/organizador/eventos/nuevo" className={`${boton.boton} ${boton.primario} ${boton.m}`}>
            + Nuevo evento
          </Link>
        }
      />

      {isPending && <Spinner />}
      {error && <Alert tipo="error">{mensajeDeError(error)}</Alert>}

      <div className={styles.stats}>
        <StatCard icono={CalendarDays} tono="teal" valor={cuenta('PUBLICADO')} etiqueta="Eventos publicados" />
        <StatCard icono={CirclePlay} tono="verde" valor={cuenta('EN_CURSO')} etiqueta="Eventos en curso" />
        <StatCard icono={FilePen} tono="ambar" valor={cuenta('BORRADOR')} etiqueta="Borradores" />
        <StatCard icono={Users} tono="navy" valor={inscripciones} etiqueta="Inscripciones" />
      </div>

      <div className={styles.columnas}>
        <section className={`tarjeta ${styles.proximos}`}>
          <div className={styles.cabecera}>
            <h2>Próximos eventos</h2>
            <Link to="/organizador/eventos">Ver todos</Link>
          </div>
          {proximos.length === 0 && !isPending && <p className="texto-secundario">No tienes eventos próximos publicados.</p>}
          {proximos.map((e) => {
            const est = ESTADO_EVENTO[e.estado]
            return (
              <div key={e.id} className={styles.evento}>
                <div className={styles.eventoTexto}>
                  <strong>{e.nombre}</strong>
                  <span className="texto-secundario">
                    {formatFecha(e.fechaInicio)} · {formatHora(e.fechaInicio)}
                  </span>
                </div>
                <div className={styles.cupo}>
                  <span>
                    {e.inscritos} / {e.cupo} inscritos
                  </span>
                  <ProgressBar valor={e.inscritos} max={e.cupo} />
                </div>
                <div className={styles.estado}>
                  <Chip tono={est.tono}>{est.texto}</Chip>
                </div>
                <Link to={`/organizador/eventos/${e.id}/pase-lista`} className={`${boton.boton} ${boton.secundario} ${boton.s}`}>
                  Pase de lista
                </Link>
              </div>
            )
          })}
        </section>

        <section className={`tarjeta ${styles.resenas}`}>
          <h2>Reseñas recientes</h2>
          <ReviewList resenas={resenas} />
        </section>
      </div>
    </>
  )
}
