import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { CalendarDays, CircleCheck, ClipboardList } from 'lucide-react'
import { mensajeDeError } from '../../api/client'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { Chip } from '../../components/ui/Chip'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog'
import { EmptyState } from '../../components/ui/EmptyState'
import { FilterSelect } from '../../components/ui/FilterSelect'
import { IconTile } from '../../components/ui/IconTile'
import { PageHeader } from '../../components/ui/PageHeader'
import { SearchBox } from '../../components/ui/SearchBox'
import { Segmented } from '../../components/ui/Segmented'
import { Spinner } from '../../components/ui/Spinner'
import { useCancelarInscripcion, useMisInscripciones } from '../../hooks/useInscripciones'
import type { Inscripcion } from '../../types'
import { ESTADO_INSCRIPCION } from '../../utils/estados'
import { formatFecha } from '../../utils/fechas'
import { puedeCancelar } from '../../utils/inscripciones'
import boton from '../../components/ui/Button.module.css'
import styles from './MisInscripciones.module.css'

type Filtro = 'todas' | 'inscrito' | 'asistido' | 'cancelada'

const FILTROS: Record<Filtro, (i: Inscripcion) => boolean> = {
  todas: () => true,
  inscrito: (i) => i.estado !== 'CANCELADA' && !i.asistenciaRegistrada,
  asistido: (i) => i.asistenciaRegistrada,
  cancelada: (i) => i.estado === 'CANCELADA',
}

/** Pantallas 06 y 06b. */
export default function MisInscripciones() {
  const { data: inscripciones = [], isPending, error } = useMisInscripciones()
  const cancelar = useCancelarInscripcion()
  const [busqueda, setBusqueda] = useState('')
  const [filtro, setFiltro] = useState<Filtro>('todas')
  const [orden, setOrden] = useState<'recientes' | 'antiguas'>('recientes')
  const [porCancelar, setPorCancelar] = useState<Inscripcion | null>(null)

  const visibles = useMemo(() => {
    const texto = busqueda.trim().toLowerCase()
    return inscripciones
      .filter(FILTROS[filtro])
      .filter((i) => i.nombreEvento.toLowerCase().includes(texto))
      .sort((a, b) =>
        orden === 'recientes'
          ? b.fechaInscripcion.localeCompare(a.fechaInscripcion)
          : a.fechaInscripcion.localeCompare(b.fechaInscripcion),
      )
  }, [inscripciones, filtro, busqueda, orden])

  const cuenta = (f: Filtro) => inscripciones.filter(FILTROS[f]).length

  return (
    <>
      <PageHeader
        titulo="Mis inscripciones"
        subtitulo="Consulta tus eventos, cancela una inscripción o entra al detalle para subir evidencias y reseñar."
      />

      <div className={styles.barra}>
        <SearchBox valor={busqueda} onChange={setBusqueda} placeholder="Buscar evento…" />
        <Segmented<Filtro>
          etiqueta="Filtrar por estado"
          valor={filtro}
          onChange={setFiltro}
          opciones={[
            { valor: 'todas', texto: `Todas · ${cuenta('todas')}` },
            { valor: 'inscrito', texto: `Inscrito · ${cuenta('inscrito')}` },
            { valor: 'asistido', texto: `Asistido · ${cuenta('asistido')}` },
            { valor: 'cancelada', texto: `Cancelada · ${cuenta('cancelada')}` },
          ]}
        />
        <span className={styles.espacio} />
        <FilterSelect value={orden} onChange={(e) => setOrden(e.target.value as 'recientes' | 'antiguas')} aria-label="Ordenar">
          <option value="recientes">Ordenar: más recientes</option>
          <option value="antiguas">Ordenar: más antiguas</option>
        </FilterSelect>
      </div>

      {isPending && <Spinner texto="Cargando tus inscripciones…" />}
      {error && <Alert tipo="error">{mensajeDeError(error)}</Alert>}
      {cancelar.error && <Alert tipo="error">{mensajeDeError(cancelar.error)}</Alert>}

      {!isPending && !error && inscripciones.length === 0 && (
        <EmptyState
          icono={ClipboardList}
          titulo="Todavía no te inscribes a ningún evento"
          texto="Explora el catálogo y aparta tu lugar."
          accion={
            <Link to="/eventos" className={`${boton.boton} ${boton.acento} ${boton.m}`}>
              Ver eventos
            </Link>
          }
        />
      )}

      {inscripciones.length > 0 && visibles.length === 0 && (
        <p className="texto-secundario">No hay inscripciones con ese filtro.</p>
      )}

      <ul className={styles.lista}>
        {visibles.map((i) => {
          const cancelada = i.estado === 'CANCELADA'
          const etiqueta = ESTADO_INSCRIPCION[i.estado]
          return (
            <li key={i.id} className={styles.fila}>
              <IconTile icono={CalendarDays} tono={cancelada ? 'gris' : 'teal'} tamano={48} />
              <div className={styles.textos}>
                <h3 className={cancelada ? styles.apagado : ''}>{i.nombreEvento}</h3>
                <span className="texto-secundario">Inscrito el {formatFecha(i.fechaInscripcion)}</span>
              </div>
              <Chip tono={etiqueta.tono}>{etiqueta.texto}</Chip>
              <div className={styles.acciones}>
                {puedeCancelar(i) && (
                  <Button variante="peligro" tamano="s" onClick={() => setPorCancelar(i)}>
                    Cancelar inscripción
                  </Button>
                )}
                {i.asistenciaRegistrada && (
                  <span className={styles.asistido}>
                    <CircleCheck size={16} /> Asistido
                  </span>
                )}
                <Link
                  to={`/eventos/${i.idEvento}`}
                  state={{ desde: 'inscripciones' }}
                  className={`${boton.boton} ${boton.secundario} ${boton.s}`}
                >
                  Ver detalle
                </Link>
              </div>
            </li>
          )
        })}
      </ul>

      <ConfirmDialog
        abierto={!!porCancelar}
        peligro
        titulo="¿Cancelar tu inscripción?"
        mensaje={`Vas a liberar tu lugar en ${porCancelar?.nombreEvento}. Si cambias de opinión tendrás que inscribirte de nuevo y dependerá de que aún haya cupo.`}
        textoConfirmar="Sí, cancelar"
        textoCancelar="No, mantener"
        cargando={cancelar.isPending}
        onConfirmar={() => cancelar.mutate(porCancelar!.id, { onSettled: () => setPorCancelar(null) })}
        onCancelar={() => setPorCancelar(null)}
      />
    </>
  )
}
