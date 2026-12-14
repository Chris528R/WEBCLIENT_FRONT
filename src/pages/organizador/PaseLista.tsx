import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Award, CircleCheck, Clock, FileText, Users, X } from 'lucide-react'
import { esEndpointFaltante, mensajeDeError } from '../../api/client'
import { ReviewList } from '../../components/eventos/ReviewList'
import { Alert } from '../../components/ui/Alert'
import { Avatar } from '../../components/ui/Avatar'
import { BackLink } from '../../components/ui/BackLink'
import { Button } from '../../components/ui/Button'
import { Chip } from '../../components/ui/Chip'
import { IconTile } from '../../components/ui/IconTile'
import { Modal } from '../../components/ui/Modal'
import { PageHeader } from '../../components/ui/PageHeader'
import { SearchBox } from '../../components/ui/SearchBox'
import { Segmented } from '../../components/ui/Segmented'
import { Spinner } from '../../components/ui/Spinner'
import { StatCard } from '../../components/ui/StatCard'
import { Tabs } from '../../components/ui/Tabs'
import { useRegistrarAsistencia } from '../../hooks/useAsistencias'
import { useEvento } from '../../hooks/useEventos'
import { useInscripcionesEvento } from '../../hooks/useInscripciones'
import { useResenasEvento } from '../../hooks/useResenas'
import type { Asistencia, Inscripcion } from '../../types'
import { ESTADO_EVENTO, ESTADO_INSCRIPCION } from '../../utils/estados'
import { formatFecha, formatRango } from '../../utils/fechas'
import { promedioResenas } from '../../utils/resenas'
import { ConstanciaModal } from './ConstanciaModal'
import boton from '../../components/ui/Button.module.css'
import t from '../../components/ui/Tabla.module.css'
import styles from './PaseLista.module.css'

type Filtro = 'todos' | 'pendientes' | 'registrados' | 'cancelados'
const FILTROS: Record<Filtro, (i: Inscripcion) => boolean> = {
  todos: () => true,
  pendientes: (i) => i.estado !== 'CANCELADA' && !i.asistenciaRegistrada,
  registrados: (i) => i.asistenciaRegistrada,
  cancelados: (i) => i.estado === 'CANCELADA',
}
const METODOS = [
  { valor: 'Lista en sitio', texto: 'El alumno estuvo presente y lo marcaste en la lista' },
  { valor: 'Código QR', texto: 'El alumno escaneó el código del evento' },
  { valor: 'Credencial escolar', texto: 'Revisaste su credencial del IPN' },
]
const COLUMNAS = { gridTemplateColumns: 'minmax(0,1fr) 170px 150px 150px 210px' }

/** Pantallas 11, 11b y 11c. */
export default function PaseLista() {
  const id = Number(useParams().id)
  const evento = useEvento(id)
  const inscritos = useInscripcionesEvento(id)
  const { data: resenas = [] } = useResenasEvento(id)
  const registrar = useRegistrarAsistencia()

  const [pestana, setPestana] = useState<'inscritos' | 'resenas'>('inscritos')
  const [filtro, setFiltro] = useState<Filtro>('todos')
  const [busqueda, setBusqueda] = useState('')
  const [seleccionada, setSeleccionada] = useState<Inscripcion | null>(null)
  const [metodo, setMetodo] = useState(METODOS[0].valor)
  const [resultado, setResultado] = useState<{ nombre: string; asistencia: Asistencia } | null>(null)
  const [constanciaDe, setConstanciaDe] = useState<{ idInscripcion: number; nombre: string } | null>(null)

  const lista = useMemo(() => inscritos.data ?? [], [inscritos.data])
  const visibles = useMemo(() => {
    const texto = busqueda.trim().toLowerCase()
    return lista.filter(FILTROS[filtro]).filter((i) => i.nombreUsuario.toLowerCase().includes(texto))
  }, [lista, filtro, busqueda])

  if (evento.isPending) return <Spinner texto="Cargando evento…" />
  if (evento.error || !evento.data) return <Alert tipo="error">{mensajeDeError(evento.error)}</Alert>
  const e = evento.data
  const est = ESTADO_EVENTO[e.estado]
  const n = (f: Filtro) => lista.filter(FILTROS[f]).length
  const prom = promedioResenas(resenas, e.calificacionPromedio)

  const abrir = (i: Inscripcion) => {
    registrar.reset()
    setMetodo(METODOS[0].valor)
    setSeleccionada(i)
  }

  const confirmar = () =>
    registrar.mutate(
      { idInscripcion: seleccionada!.id, metodoVerificacion: metodo },
      {
        onSuccess: (asistencia) => {
          setResultado({ nombre: seleccionada!.nombreUsuario, asistencia })
          setSeleccionada(null)
        },
      },
    )

  return (
    <>
      <BackLink to="/organizador/eventos" texto="Volver a mis eventos" />
      <PageHeader
        titulo={e.nombre}
        subtitulo={`${formatRango(e.fechaInicio, e.fechaFin)}${e.lugar ? ` · ${e.lugar}` : ''}`}
        acciones={
          <>
            <Chip tono={est.tono}>{est.texto}</Chip>
            <Link to={`/organizador/eventos/${e.id}/editar`} className={`${boton.boton} ${boton.secundario} ${boton.m}`}>
              Editar evento
            </Link>
          </>
        }
      />

      <div className={styles.stats}>
        <StatCard icono={Users} tono="navy" valor={lista.length - n('cancelados')} etiqueta="Inscritos" />
        <StatCard icono={CircleCheck} tono="verde" valor={n('registrados')} etiqueta="Asistencias registradas" />
        <StatCard icono={Clock} tono="ambar" valor={n('pendientes')} etiqueta="Pendientes de registrar" />
        <StatCard icono={X} tono="rojo" valor={n('cancelados')} etiqueta="Cancelaciones" />
      </div>

      <Tabs
        valor={pestana}
        onChange={setPestana}
        pestanas={[
          { valor: 'inscritos', texto: `Inscritos · ${lista.length}` },
          { valor: 'resenas', texto: `Reseñas · ${resenas.length}` },
        ]}
      />

      {pestana === 'inscritos' && (
        <>
          <div className={styles.barra}>
            <SearchBox valor={busqueda} onChange={setBusqueda} placeholder="Buscar alumno…" />
            <Segmented<Filtro>
              etiqueta="Filtrar inscritos"
              valor={filtro}
              onChange={setFiltro}
              opciones={[
                { valor: 'todos', texto: 'Todos' },
                { valor: 'pendientes', texto: 'Pendientes' },
                { valor: 'registrados', texto: 'Registrados' },
                { valor: 'cancelados', texto: 'Cancelados' },
              ]}
            />
          </div>

          {inscritos.isPending && <Spinner texto="Cargando inscritos…" />}
          {inscritos.error && (
            <Alert tipo={esEndpointFaltante(inscritos.error) ? 'info' : 'error'}>
              {esEndpointFaltante(inscritos.error)
                ? 'La lista de inscritos aparecerá cuando el backend tenga GET /inscripciones/evento/{idEvento}.'
                : mensajeDeError(inscritos.error)}
            </Alert>
          )}

          {inscritos.data && (
            <div className={t.tabla}>
              <div className={t.encabezado} style={COLUMNAS}>
                <span>Alumno</span>
                <span>Inscripción</span>
                <span>Estado</span>
                <span>Asistencia</span>
                <span style={{ textAlign: 'right' }}>Acción</span>
              </div>
              {visibles.length === 0 && <div className={t.vacio}>No hay inscritos con ese filtro.</div>}
              {visibles.map((i) => {
                const cancelada = i.estado === 'CANCELADA'
                const etiqueta = ESTADO_INSCRIPCION[i.estado]
                return (
                  <div key={i.id} className={t.fila} style={COLUMNAS}>
                    <div className={t.celda}>
                      <Avatar nombre={i.nombreUsuario} />
                      <span className={t.principal} style={cancelada ? { color: 'var(--neutral-600)' } : undefined}>
                        {i.nombreUsuario}
                      </span>
                    </div>
                    <span className="texto-secundario">{formatFecha(i.fechaInscripcion)}</span>
                    <div>
                      <Chip tono={etiqueta.tono}>{etiqueta.texto}</Chip>
                    </div>
                    <div>
                      {cancelada ? (
                        <span className="texto-secundario">—</span>
                      ) : (
                        <Chip tono={i.asistenciaRegistrada ? 'teal' : 'gris'}>{i.asistenciaRegistrada ? 'Registrada' : 'Pendiente'}</Chip>
                      )}
                    </div>
                    <div className={`${t.celda} ${t.derecha}`}>
                      {i.asistenciaRegistrada ? (
                        <Button
                          variante="secundario"
                          tamano="s"
                          onClick={() => setConstanciaDe({ idInscripcion: i.id, nombre: i.nombreUsuario })}
                        >
                          <FileText size={16} /> Constancia
                        </Button>
                      ) : i.estado === 'CONFIRMADA' ? (
                        <Button variante="acento" tamano="s" onClick={() => abrir(i)}>
                          Registrar asistencia
                        </Button>
                      ) : (
                        <span className="texto-secundario">Sin acción</span>
                      )}
                    </div>
                  </div>
                )
              })}
              <div className={t.pie}>
                <span>
                  Mostrando {visibles.length} de {lista.length} inscritos
                </span>
              </div>
            </div>
          )}
        </>
      )}

      {pestana === 'resenas' && (
        <section className="tarjeta">
          <div className={styles.resenasCabecera}>
            <h2>Reseñas</h2>
            {prom !== null && <strong className={styles.promedio}>{prom.toFixed(1)} / 5</strong>}
          </div>
          <ReviewList resenas={resenas} />
        </section>
      )}

      {/* 11b · Registrar asistencia */}
      <Modal
        abierto={!!seleccionada}
        onCerrar={() => setSeleccionada(null)}
        titulo="Registrar asistencia"
        pie={
          <>
            <Button variante="secundario" onClick={() => setSeleccionada(null)} disabled={registrar.isPending}>
              Cancelar
            </Button>
            <Button variante="acento" onClick={confirmar} cargando={registrar.isPending}>
              Registrar asistencia
            </Button>
          </>
        }
      >
        {seleccionada && (
          <div className={styles.quien}>
            <Avatar nombre={seleccionada.nombreUsuario} tamano={40} />
            <div>
              <strong>{seleccionada.nombreUsuario}</strong>
              <span className="texto-secundario">{e.nombre}</span>
            </div>
          </div>
        )}
        <div className={styles.metodos} role="radiogroup" aria-label="Método de verificación">
          <strong className={styles.etiqueta}>Método de verificación</strong>
          {METODOS.map((m) => (
            <button
              key={m.valor}
              type="button"
              role="radio"
              aria-checked={metodo === m.valor}
              className={`${styles.metodo} ${metodo === m.valor ? styles.metodoActivo : ''}`}
              onClick={() => setMetodo(m.valor)}
            >
              <span className={styles.radio} />
              <span className={styles.metodoTexto}>
                <strong>{m.valor}</strong>
                <span className="texto-secundario">{m.texto}</span>
              </span>
            </button>
          ))}
        </div>
        {registrar.error && <Alert tipo="error">{mensajeDeError(registrar.error)}</Alert>}
      </Modal>

      {/* 11c · Asistencia registrada */}
      <Modal
        abierto={!!resultado}
        onCerrar={() => setResultado(null)}
        pie={
          <>
            <Button
              variante="secundario"
              onClick={() => {
                setConstanciaDe({ idInscripcion: resultado!.asistencia.idInscripcion, nombre: resultado!.nombre })
                setResultado(null)
              }}
            >
              <FileText size={16} /> Subir constancia
            </Button>
            <Button onClick={() => setResultado(null)}>Listo</Button>
          </>
        }
      >
        {resultado && (
          <div className={styles.exito}>
            <IconTile icono={CircleCheck} tono="verde" tamano={64} redondo />
            <h2>Asistencia registrada</h2>
            <p className="texto-secundario">
              {resultado.asistencia.insigniasOtorgadas.length > 0
                ? `${resultado.nombre} recibió ${resultado.asistencia.insigniasOtorgadas.length} ${resultado.asistencia.insigniasOtorgadas.length === 1 ? 'insignia' : 'insignias'} por asistir a este evento.`
                : `Se registró la asistencia de ${resultado.nombre}.`}
            </p>
            {resultado.asistencia.insigniasOtorgadas.map((i) => (
              <div key={i.id} className={styles.premio}>
                <IconTile icono={Award} tono="oroSolido" tamano={36} redondo />
                <strong>{i.nombre}</strong>
                <Chip tono="oro" punto={false}>
                  +{i.puntos} pts
                </Chip>
              </div>
            ))}
            <span className={styles.metodoFinal}>
              Verificación: {resultado.asistencia.metodoVerificacion} · {formatFecha(resultado.asistencia.fechaRegistro)}
            </span>
          </div>
        )}
      </Modal>

      {/* Constancia de asistencia (PDF) */}
      {constanciaDe && (
        <ConstanciaModal
          key={constanciaDe.idInscripcion}
          idInscripcion={constanciaDe.idInscripcion}
          nombreAlumno={constanciaDe.nombre}
          nombreEvento={e.nombre}
          onCerrar={() => setConstanciaDe(null)}
        />
      )}
    </>
  )
}
