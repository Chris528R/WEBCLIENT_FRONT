import { useMemo, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Award, Pencil, Trash2 } from 'lucide-react'
import { mensajeDeError } from '../../api/client'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { Chip } from '../../components/ui/Chip'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog'
import { EmptyState } from '../../components/ui/EmptyState'
import { Input, Textarea } from '../../components/ui/Field'
import { InsigniaIcono } from '../../components/ui/InsigniaIcono'
import { Modal } from '../../components/ui/Modal'
import { PageHeader } from '../../components/ui/PageHeader'
import { SearchBox } from '../../components/ui/SearchBox'
import { Spinner } from '../../components/ui/Spinner'
import { useEliminarInsignia, useGuardarInsignia, useInsignias } from '../../hooks/useCatalogos'
import type { Insignia } from '../../types'
import t from '../../components/ui/Tabla.module.css'
import styles from './Catalogos.module.css'

// Mismas reglas que InsigniaRequestDTO
const esquema = z.object({
  nombre: z.string().trim().min(1, 'Escribe el nombre').max(100, 'Máximo 100 caracteres'),
  descripcion: z.string().optional(),
  icono: z.string().max(255, 'Máximo 255 caracteres').optional(),
  puntos: z.number({ error: 'Escribe los puntos' }).int('Debe ser un número entero').min(0, 'No pueden ser negativos'),
})
type Datos = z.infer<typeof esquema>
const VACIO: Datos = { nombre: '', descripcion: '', icono: '', puntos: 10 }

/** Pantallas 13 y 13b */
export default function Insignias() {
  const { data: insignias = [], isPending, error } = useInsignias()
  const guardar = useGuardarInsignia()
  const eliminar = useEliminarInsignia()
  const [busqueda, setBusqueda] = useState('')
  const [modal, setModal] = useState<{ abierto: boolean; insignia?: Insignia }>({ abierto: false })
  const [porBorrar, setPorBorrar] = useState<Insignia | null>(null)

  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors, isDirty },
  } = useForm<Datos>({ resolver: zodResolver(esquema), defaultValues: VACIO })
  const [descartando, setDescartando] = useState(false)
  const iconoActual = useWatch({ control, name: 'icono' })

  const visibles = useMemo(() => {
    const texto = busqueda.trim().toLowerCase()
    return insignias.filter((i) => i.nombre.toLowerCase().includes(texto))
  }, [insignias, busqueda])

  const abrir = (insignia?: Insignia) => {
    guardar.reset()
    reset(
      insignia
        ? { nombre: insignia.nombre, descripcion: insignia.descripcion ?? '', icono: insignia.icono ?? '', puntos: insignia.puntos }
        : VACIO,
    )
    setModal({ abierto: true, insignia })
  }
  const cerrar = () => {
    setDescartando(false)
    setModal({ abierto: false })
  }
  // Cerrar el modal con cambios sin guardar pide confirmación.
  const intentarCerrar = () => (isDirty ? setDescartando(true) : cerrar())

  const enviar = (d: Datos) =>
    guardar.mutate(
      {
        id: modal.insignia?.id,
        datos: {
          nombre: d.nombre,
          descripcion: d.descripcion?.trim() || undefined,
          icono: d.icono?.trim() || undefined,
          puntos: d.puntos,
        },
      },
      { onSuccess: cerrar },
    )

  return (
    <>
      <PageHeader
        titulo="Insignias"
        subtitulo="Recompensas que reciben los alumnos al registrar su asistencia a un evento."
        acciones={<Button onClick={() => abrir()}>+ Nueva insignia</Button>}
      />

      <div className={styles.barra}>
        <SearchBox valor={busqueda} onChange={setBusqueda} placeholder="Buscar insignia…" />
        <span className="texto-secundario">{visibles.length} insignias</span>
      </div>

      {isPending && <Spinner />}
      {error && <Alert tipo="error">{mensajeDeError(error)}</Alert>}
      {eliminar.error && <Alert tipo="error">{mensajeDeError(eliminar.error)}</Alert>}
      {!isPending && !error && insignias.length === 0 && (
        <EmptyState icono={Award} titulo="Todavía no hay insignias" texto="Crea la primera para empezar a premiar la asistencia." />
      )}

      <div className={styles.cuadricula}>
        {visibles.map((i) => (
          <article key={i.id} className={`tarjeta ${styles.insignia}`}>
            <div className={styles.insigniaCabecera}>
              <InsigniaIcono icono={i.icono} />
              <div className={t.acciones}>
                <button className={t.iconoBoton} onClick={() => abrir(i)} title="Editar" aria-label={`Editar ${i.nombre}`}>
                  <Pencil size={16} />
                </button>
                <button className={`${t.iconoBoton} ${t.peligro}`} onClick={() => setPorBorrar(i)} title="Eliminar" aria-label={`Eliminar ${i.nombre}`}>
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
            <h3>{i.nombre}</h3>
            {i.descripcion && <p className="texto-secundario">{i.descripcion}</p>}
            <Chip tono="oro" punto={false}>
              +{i.puntos} pts
            </Chip>
          </article>
        ))}
      </div>

      <Modal
        abierto={modal.abierto}
        onCerrar={intentarCerrar}
        titulo={modal.insignia ? 'Editar insignia' : 'Nueva insignia'}
        ancho={520}
        pie={
          <>
            <Button variante="secundario" onClick={intentarCerrar}>
              Cancelar
            </Button>
            <Button onClick={handleSubmit(enviar)} cargando={guardar.isPending}>
              Guardar insignia
            </Button>
          </>
        }
      >
        <div className={styles.iconoFila}>
          <div className={styles.vistaIcono}>
            <InsigniaIcono key={iconoActual} icono={iconoActual} tamano={72} />
            <span>Vista previa</span>
          </div>
          <Input etiqueta="Ícono (URL de la imagen)" placeholder="https://…/insignia.png" {...register('icono')} error={errors.icono?.message} />
        </div>
        <Input etiqueta="Nombre *" maxLength={100} {...register('nombre')} error={errors.nombre?.message} />
        <Textarea etiqueta="Descripción" {...register('descripcion')} />
        <div className={styles.iconoFila}>
          <div style={{ width: 160, flexShrink: 0 }}>
            <Input etiqueta="Puntos *" type="number" min={0} {...register('puntos', { valueAsNumber: true })} error={errors.puntos?.message} />
          </div>
          <p className="texto-secundario" style={{ fontSize: 13 }}>
            Los puntos se suman al perfil del alumno. No pueden ser negativos.
          </p>
        </div>
        {guardar.error && <Alert tipo="error">{mensajeDeError(guardar.error)}</Alert>}
      </Modal>

      <ConfirmDialog
        abierto={descartando}
        peligro
        titulo="¿Descartar los cambios?"
        mensaje="No has guardado esta insignia. Si cierras ahora se pierde lo que escribiste."
        textoConfirmar="Descartar"
        textoCancelar="Seguir editando"
        onConfirmar={cerrar}
        onCancelar={() => setDescartando(false)}
      />

      <ConfirmDialog
        abierto={!!porBorrar}
        peligro
        titulo="¿Eliminar esta insignia?"
        mensaje={`Se eliminará "${porBorrar?.nombre}". Si algún evento la otorga o ya se entregó a alumnos, el servidor no permitirá borrarla.`}
        textoConfirmar="Sí, eliminar"
        textoCancelar="Cancelar"
        cargando={eliminar.isPending}
        onConfirmar={() => eliminar.mutate(porBorrar!.id, { onSettled: () => setPorBorrar(null) })}
        onCancelar={() => setPorBorrar(null)}
      />
    </>
  )
}
