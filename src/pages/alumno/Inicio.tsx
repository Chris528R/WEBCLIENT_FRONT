import { useMemo, useState } from 'react'
import { CalendarX2 } from 'lucide-react'
import { mensajeDeError } from '../../api/client'
import { EventCard } from '../../components/eventos/EventCard'
import { Alert } from '../../components/ui/Alert'
import { EmptyState } from '../../components/ui/EmptyState'
import { FilterSelect } from '../../components/ui/FilterSelect'
import { PageHeader } from '../../components/ui/PageHeader'
import { SearchBox } from '../../components/ui/SearchBox'
import { Spinner } from '../../components/ui/Spinner'
import { useCategorias } from '../../hooks/useCatalogos'
import { useEventos } from '../../hooks/useEventos'
import { DIFICULTADES, MODALIDADES, type Dificultad, type FiltrosEventos, type Modalidad } from '../../types'
import { DIFICULTAD, MODALIDAD } from '../../utils/estados'
import styles from './Inicio.module.css'

/** Catálogo de eventos (pantalla 04). Los filtros van al backend; la búsqueda por nombre es local. */
export default function Inicio() {
  const [busqueda, setBusqueda] = useState('')
  const [filtros, setFiltros] = useState<FiltrosEventos>({ estado: 'PUBLICADO' })
  const { data: eventos, isPending, error } = useEventos(filtros)
  const { data: categorias = [] } = useCategorias()

  const visibles = useMemo(() => {
    const texto = busqueda.trim().toLowerCase()
    return (eventos ?? []).filter((e) => e.nombre.toLowerCase().includes(texto))
  }, [eventos, busqueda])

  const cambiar = <K extends keyof FiltrosEventos>(clave: K, valor: string) =>
    setFiltros((f) => ({ ...f, [clave]: valor === '' ? undefined : clave === 'categoriaId' ? Number(valor) : valor }))

  return (
    <>
      <PageHeader
        titulo="Eventos disponibles"
        subtitulo="Explora los eventos publicados y aparta tu lugar antes de que se llenen."
      />

      <div className={styles.barra}>
        <SearchBox valor={busqueda} onChange={setBusqueda} placeholder="Buscar por nombre del evento…" ancho={420} />
        <FilterSelect value={filtros.categoriaId ?? ''} onChange={(e) => cambiar('categoriaId', e.target.value)} aria-label="Categoría">
          <option value="">Categoría: todas</option>
          {categorias.map((c) => (
            <option key={c.id} value={c.id}>
              {c.nombre}
            </option>
          ))}
        </FilterSelect>
        <FilterSelect value={filtros.modalidad ?? ''} onChange={(e) => cambiar('modalidad', e.target.value as Modalidad)} aria-label="Modalidad">
          <option value="">Modalidad: todas</option>
          {MODALIDADES.map((m) => (
            <option key={m} value={m}>
              {MODALIDAD[m]}
            </option>
          ))}
        </FilterSelect>
        <FilterSelect value={filtros.dificultad ?? ''} onChange={(e) => cambiar('dificultad', e.target.value as Dificultad)} aria-label="Dificultad">
          <option value="">Dificultad: todas</option>
          {DIFICULTADES.map((d) => (
            <option key={d} value={d}>
              {DIFICULTAD[d]}
            </option>
          ))}
        </FilterSelect>
        <span className={styles.espacio} />
        {eventos && <span className="texto-secundario">{visibles.length} eventos</span>}
      </div>

      {isPending && <Spinner texto="Cargando eventos…" />}
      {error && <Alert tipo="error">{mensajeDeError(error)}</Alert>}
      {eventos && visibles.length === 0 && (
        <EmptyState icono={CalendarX2} titulo="No hay eventos con esos filtros" texto="Prueba con otra categoría o quita la búsqueda." />
      )}

      {visibles.length > 0 && (
        <div className={styles.cuadricula}>
          {visibles.map((e) => (
            <EventCard key={e.id} evento={e} />
          ))}
        </div>
      )}
    </>
  )
}
