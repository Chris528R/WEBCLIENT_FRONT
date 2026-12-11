import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ClipboardList, Pencil, Trash2 } from 'lucide-react'
import { mensajeDeError } from '../../api/client'
import { Alert } from '../../components/ui/Alert'
import { Chip } from '../../components/ui/Chip'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog'
import { PageHeader } from '../../components/ui/PageHeader'
import { ProgressBar } from '../../components/ui/ProgressBar'
import { SearchBox } from '../../components/ui/SearchBox'
import { Segmented } from '../../components/ui/Segmented'
import { Spinner } from '../../components/ui/Spinner'
import { useEliminarEvento, useEventos } from '../../hooks/useEventos'
import { ESTADOS_EVENTO, type EstadoEvento, type Evento } from '../../types'
import { ESTADO_EVENTO, MODALIDAD } from '../../utils/estados'
import { formatFecha, formatHora } from '../../utils/fechas'
import boton from '../../components/ui/Button.module.css'
import t from '../../components/ui/Tabla.module.css'
import styles from './MisEventos.module.css'

type Filtro = 'TODOS' | EstadoEvento
const COLUMNAS = { gridTemplateColumns: 'minmax(0,1fr) 150px 110px 150px 120px 130px' }

/** Pantalla 09 */
export default function MisEventos() {
  const { data: eventos = [], isPending, error } = useEventos()
  const eliminar = useEliminarEvento()
  const [filtro, setFiltro] = useState<Filtro>('TODOS')
  const [busqueda, setBusqueda] = useState('')
  const [porBorrar, setPorBorrar] = useState<Evento | null>(null)

  const visibles = useMemo(() => {
    const texto = busqueda.trim().toLowerCase()
    return eventos
      .filter((e) => filtro === 'TODOS' || e.estado === filtro)
      .filter((e) => e.nombre.toLowerCase().includes(texto))
      .sort((a, b) => a.fechaInicio.localeCompare(b.fechaInicio))
  }, [eventos, filtro, busqueda])

  const opciones = [
    { valor: 'TODOS' as Filtro, texto: `Todos · ${eventos.length}` },
    ...ESTADOS_EVENTO.map((e) => ({
      valor: e as Filtro,
      texto: `${ESTADO_EVENTO[e].texto} · ${eventos.filter((x) => x.estado === e).length}`,
    })),
  ]

  return (
    <>
      <PageHeader
        titulo="Mis eventos"
        subtitulo="Crea, edita y publica tus eventos. Desde aquí entras al pase de lista."
        acciones={
          <Link to="/organizador/eventos/nuevo" className={`${boton.boton} ${boton.primario} ${boton.m}`}>
            + Nuevo evento
          </Link>
        }
      />

      <div className={styles.barra}>
        <SearchBox valor={busqueda} onChange={setBusqueda} placeholder="Buscar evento…" />
        <Segmented<Filtro> etiqueta="Filtrar por estado" valor={filtro} onChange={setFiltro} opciones={opciones} />
      </div>

      {isPending && <Spinner texto="Cargando eventos…" />}
      {error && <Alert tipo="error">{mensajeDeError(error)}</Alert>}
      {eliminar.error && <Alert tipo="error">{mensajeDeError(eliminar.error)}</Alert>}

      {!isPending && !error && (
        <div className={t.tabla}>
          <div className={t.encabezado} style={COLUMNAS}>
            <span>Evento</span>
            <span>Fecha</span>
            <span>Modalidad</span>
            <span>Inscritos</span>
            <span>Estado</span>
            <span>Acciones</span>
          </div>
          {visibles.length === 0 && <div className={t.vacio}>No hay eventos con ese filtro.</div>}
          {visibles.map((e) => {
            const est = ESTADO_EVENTO[e.estado]
            const lleno = e.inscritos >= e.cupo
            return (
              <div key={e.id} className={t.fila} style={COLUMNAS}>
                <div className={t.columna}>
                  <span className={t.principal}>{e.nombre}</span>
                  <span className={t.secundario}>{e.categorias.map((c) => c.nombre).join(' · ') || 'Sin categoría'}</span>
                </div>
                <div className={t.columna}>
                  <strong>{formatFecha(e.fechaInicio)}</strong>
                  <span className={t.secundario}>
                    {formatHora(e.fechaInicio)} – {formatHora(e.fechaFin)}
                  </span>
                </div>
                <span className="texto-secundario">{MODALIDAD[e.modalidad]}</span>
                <div className={t.columna}>
                  <strong style={lleno ? { color: 'var(--danger-600)' } : undefined}>
                    {e.inscritos} / {e.cupo}
                  </strong>
                  <ProgressBar valor={e.inscritos} max={e.cupo} />
                </div>
                <div>
                  <Chip tono={est.tono}>{est.texto}</Chip>
                </div>
                <div className={t.acciones}>
                  <Link to={`/organizador/eventos/${e.id}/pase-lista`} className={t.iconoBoton} title="Pase de lista" aria-label="Pase de lista">
                    <ClipboardList size={16} />
                  </Link>
                  <Link to={`/organizador/eventos/${e.id}/editar`} className={t.iconoBoton} title="Editar" aria-label="Editar">
                    <Pencil size={16} />
                  </Link>
                  <button className={`${t.iconoBoton} ${t.peligro}`} onClick={() => setPorBorrar(e)} title="Eliminar" aria-label="Eliminar">
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            )
          })}
          <div className={t.pie}>
            <span>
              Mostrando {visibles.length} de {eventos.length} eventos
            </span>
          </div>
        </div>
      )}

      <ConfirmDialog
        abierto={!!porBorrar}
        peligro
        titulo="¿Eliminar este evento?"
        mensaje={`Se eliminará "${porBorrar?.nombre}". Si ya tiene inscritos, considera cambiar su estado a Cancelado en lugar de borrarlo.`}
        textoConfirmar="Sí, eliminar"
        textoCancelar="Cancelar"
        cargando={eliminar.isPending}
        onConfirmar={() => eliminar.mutate(porBorrar!.id, { onSettled: () => setPorBorrar(null) })}
        onCancelar={() => setPorBorrar(null)}
      />
    </>
  )
}
