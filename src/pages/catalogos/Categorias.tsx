import { useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Pencil, Tag, Trash2 } from 'lucide-react'
import { mensajeDeError } from '../../api/client'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { Chip } from '../../components/ui/Chip'
import { ConfirmarSalida } from '../../components/ui/ConfirmarSalida'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog'
import { Input, Textarea } from '../../components/ui/Field'
import { IconTile } from '../../components/ui/IconTile'
import { PageHeader } from '../../components/ui/PageHeader'
import { SearchBox } from '../../components/ui/SearchBox'
import { Spinner } from '../../components/ui/Spinner'
import { useCategorias, useEliminarCategoria, useGuardarCategoria } from '../../hooks/useCatalogos'
import type { Categoria } from '../../types'
import t from '../../components/ui/Tabla.module.css'
import styles from './Catalogos.module.css'

const esquema = z.object({
  nombre: z.string().trim().min(1, 'Escribe el nombre').max(100, 'Máximo 100 caracteres'),
  descripcion: z.string().optional(),
})
type Datos = z.infer<typeof esquema>
const COLUMNAS = { gridTemplateColumns: '230px minmax(0,1fr) 92px' }

/** Pantalla 12 */
export default function Categorias() {
  const { data: categorias = [], isPending, error } = useCategorias()
  const guardar = useGuardarCategoria()
  const eliminar = useEliminarCategoria()
  const [busqueda, setBusqueda] = useState('')
  const [editando, setEditando] = useState<Categoria | null>(null)
  const [porBorrar, setPorBorrar] = useState<Categoria | null>(null)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<Datos>({ resolver: zodResolver(esquema), defaultValues: { nombre: '', descripcion: '' } })
  // Acción pendiente (editar otra / limpiar) mientras se confirma descartar cambios.
  const [pendiente, setPendiente] = useState<(() => void) | null>(null)
  const conConfirmacion = (accion: () => void) => (isDirty ? setPendiente(() => accion) : accion())

  const visibles = useMemo(() => {
    const texto = busqueda.trim().toLowerCase()
    return categorias.filter((c) => c.nombre.toLowerCase().includes(texto))
  }, [categorias, busqueda])

  const editar = (c: Categoria) => {
    guardar.reset()
    setEditando(c)
    reset({ nombre: c.nombre, descripcion: c.descripcion ?? '' })
  }

  const nueva = () => {
    guardar.reset()
    setEditando(null)
    reset({ nombre: '', descripcion: '' })
  }

  const enviar = (d: Datos) =>
    guardar.mutate(
      { id: editando?.id, datos: { nombre: d.nombre, descripcion: d.descripcion?.trim() || undefined } },
      { onSuccess: nueva },
    )

  return (
    <>
      <PageHeader titulo="Categorías" subtitulo="Agrupa los eventos para que los alumnos los filtren en Inicio." />

      <div className={styles.columnas}>
        <div className={styles.principal}>
          <SearchBox valor={busqueda} onChange={setBusqueda} placeholder="Buscar categoría…" />
          {isPending && <Spinner />}
          {error && <Alert tipo="error">{mensajeDeError(error)}</Alert>}
          {eliminar.error && <Alert tipo="error">{mensajeDeError(eliminar.error)}</Alert>}
          {!isPending && !error && (
            <div className={t.tabla}>
              <div className={t.encabezado} style={COLUMNAS}>
                <span>Nombre</span>
                <span>Descripción</span>
                <span>Acciones</span>
              </div>
              {visibles.length === 0 && <div className={t.vacio}>No hay categorías.</div>}
              {visibles.map((c) => (
                <div key={c.id} className={`${t.fila} ${editando?.id === c.id ? t.seleccionada : ''}`} style={COLUMNAS}>
                  <div className={t.celda}>
                    <IconTile icono={Tag} tono={editando?.id === c.id ? 'teal' : 'navy'} tamano={32} />
                    <span className={t.principal}>{c.nombre}</span>
                  </div>
                  <span className="texto-secundario">{c.descripcion || '—'}</span>
                  <div className={t.acciones}>
                    <button className={t.iconoBoton} onClick={() => conConfirmacion(() => editar(c))} title="Editar" aria-label={`Editar ${c.nombre}`}>
                      <Pencil size={16} />
                    </button>
                    <button className={`${t.iconoBoton} ${t.peligro}`} onClick={() => setPorBorrar(c)} title="Eliminar" aria-label={`Eliminar ${c.nombre}`}>
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <form className={`tarjeta ${styles.formulario}`} onSubmit={handleSubmit(enviar)} noValidate>
          <div className={styles.cabecera}>
            <h2>{editando ? 'Editar categoría' : 'Nueva categoría'}</h2>
            {editando && <Chip tono="teal">Editando</Chip>}
          </div>
          <Input etiqueta="Nombre *" maxLength={100} ayuda="Máximo 100 caracteres." {...register('nombre')} error={errors.nombre?.message} />
          <Textarea etiqueta="Descripción" {...register('descripcion')} />
          {guardar.error && <Alert tipo="error">{mensajeDeError(guardar.error)}</Alert>}
          <div className={styles.botones}>
            <Button variante="secundario" bloque onClick={() => conConfirmacion(nueva)}>
              {editando ? 'Cancelar' : 'Limpiar'}
            </Button>
            <Button type="submit" bloque cargando={guardar.isPending}>
              {editando ? 'Guardar cambios' : 'Crear categoría'}
            </Button>
          </div>
          <Alert tipo="aviso">Una categoría que ya está asignada a eventos no se puede eliminar.</Alert>
        </form>
      </div>

      <ConfirmarSalida activo={isDirty && !guardar.isPending} />
      <ConfirmDialog
        abierto={!!pendiente}
        peligro
        titulo="¿Descartar los cambios?"
        mensaje="Tienes cambios sin guardar en el formulario de categoría."
        textoConfirmar="Descartar"
        textoCancelar="Seguir editando"
        onConfirmar={() => {
          pendiente?.()
          setPendiente(null)
        }}
        onCancelar={() => setPendiente(null)}
      />

      <ConfirmDialog
        abierto={!!porBorrar}
        peligro
        titulo="¿Eliminar esta categoría?"
        mensaje={`Se eliminará "${porBorrar?.nombre}".`}
        textoConfirmar="Sí, eliminar"
        textoCancelar="Cancelar"
        cargando={eliminar.isPending}
        onConfirmar={() =>
          eliminar.mutate(porBorrar!.id, {
            onSettled: () => setPorBorrar(null),
            onSuccess: () => editando?.id === porBorrar?.id && nueva(),
          })
        }
        onCancelar={() => setPorBorrar(null)}
      />
    </>
  )
}
