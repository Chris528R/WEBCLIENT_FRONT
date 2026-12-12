import { useEffect, useState } from 'react'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { X } from 'lucide-react'
import { mensajeDeError } from '../../api/client'
import { EventCard } from '../../components/eventos/EventCard'
import { Alert } from '../../components/ui/Alert'
import { BackLink } from '../../components/ui/BackLink'
import { Button } from '../../components/ui/Button'
import { Checkbox } from '../../components/ui/Checkbox'
import { Chip } from '../../components/ui/Chip'
import { ConfirmarSalida } from '../../components/ui/ConfirmarSalida'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog'
import { Input, Select, Textarea } from '../../components/ui/Field'
import { InsigniaIcono } from '../../components/ui/InsigniaIcono'
import { PageHeader } from '../../components/ui/PageHeader'
import { Segmented } from '../../components/ui/Segmented'
import { Spinner } from '../../components/ui/Spinner'
import { useCategorias, useInsignias } from '../../hooks/useCatalogos'
import { useEvento, useGuardarEvento } from '../../hooks/useEventos'
import { DIFICULTADES, ESTADOS_EVENTO, MODALIDADES, type Evento } from '../../types'
import { DIFICULTAD, ESTADO_EVENTO, MODALIDAD } from '../../utils/estados'
import { aInputFechaHora, desdeInputFechaHora } from '../../utils/fechas'
import boton from '../../components/ui/Button.module.css'
import styles from './EventoForm.module.css'

// Mismas reglas que EventoRequestDTO
const esquema = z
  .object({
    nombre: z.string().trim().min(1, 'Escribe el nombre').max(150, 'Máximo 150 caracteres'),
    descripcion: z.string().optional(),
    fechaInicio: z.string().min(1, 'Elige la fecha de inicio'),
    fechaFin: z.string().min(1, 'Elige la fecha de fin'),
    lugar: z.string().max(200, 'Máximo 200 caracteres').optional(),
    cupo: z.number({ error: 'Escribe el cupo' }).int('Debe ser un número entero').min(0, 'No puede ser negativo'),
    modalidad: z.enum(MODALIDADES),
    dificultad: z.enum(DIFICULTADES),
    estado: z.enum(ESTADOS_EVENTO),
    categoriaIds: z.array(z.number()),
    insigniaIds: z.array(z.number()),
  })
  .refine((d) => !d.fechaInicio || !d.fechaFin || d.fechaFin > d.fechaInicio, {
    message: 'El fin debe ser posterior al inicio',
    path: ['fechaFin'],
  })
type Datos = z.infer<typeof esquema>

const VACIO: Datos = {
  nombre: '',
  descripcion: '',
  fechaInicio: '',
  fechaFin: '',
  lugar: '',
  cupo: 30,
  modalidad: 'PRESENCIAL',
  dificultad: 'BASICO',
  estado: 'BORRADOR',
  categoriaIds: [],
  insigniaIds: [],
}

function aFormulario(e: Evento): Datos {
  return {
    nombre: e.nombre,
    descripcion: e.descripcion ?? '',
    fechaInicio: aInputFechaHora(e.fechaInicio),
    fechaFin: aInputFechaHora(e.fechaFin),
    lugar: e.lugar ?? '',
    cupo: e.cupo,
    modalidad: e.modalidad,
    dificultad: e.dificultad,
    estado: e.estado,
    categoriaIds: e.categorias.map((c) => c.id),
    insigniaIds: e.insignias.map((i) => i.id),
  }
}

/** Pantalla 10. Sin :id crea; con :id edita. */
export default function EventoForm() {
  const params = useParams()
  const id = params.id ? Number(params.id) : undefined
  const navigate = useNavigate()
  const existente = useEvento(id ?? NaN)
  const { data: categorias = [] } = useCategorias()
  const { data: insignias = [] } = useInsignias()
  const guardar = useGuardarEvento()

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors, isDirty },
  } = useForm<Datos>({ resolver: zodResolver(esquema), defaultValues: VACIO })
  const [guardado, setGuardado] = useState(false)
  const [porCancelar, setPorCancelar] = useState<Datos | null>(null)

  // Al guardar se desactiva el aviso de "salir sin guardar" y luego se regresa a la lista.
  useEffect(() => {
    if (guardado) navigate('/organizador/eventos')
  }, [guardado, navigate])

  useEffect(() => {
    if (existente.data) reset(aFormulario(existente.data))
  }, [existente.data, reset])

  const valores = useWatch({ control }) as Datos

  if (id && existente.isPending) return <Spinner texto="Cargando evento…" />
  if (id && existente.error) return <Alert tipo="error">{mensajeDeError(existente.error)}</Alert>

  const guardarDatos = (d: Datos) =>
    guardar.mutate(
      {
        id,
        datos: {
          ...d,
          descripcion: d.descripcion?.trim() || undefined,
          lugar: d.lugar?.trim() || undefined,
          fechaInicio: desdeInputFechaHora(d.fechaInicio),
          fechaFin: desdeInputFechaHora(d.fechaFin),
        },
      },
      { onSuccess: () => setGuardado(true) },
    )

  // Pasar un evento a Cancelado afecta a todos los inscritos: se pide confirmación.
  const enviar = (d: Datos) => {
    const cancelaAhora = d.estado === 'CANCELADO' && existente.data?.estado !== 'CANCELADO'
    if (cancelaAhora) setPorCancelar(d)
    else guardarDatos(d)
  }

  // Evento armado con lo que lleva el formulario, para la vista previa.
  const vistaPrevia: Evento = {
    id: id ?? 0,
    nombre: valores.nombre || 'Nombre del evento',
    descripcion: valores.descripcion || null,
    fechaInicio: valores.fechaInicio ? desdeInputFechaHora(valores.fechaInicio) : new Date().toISOString().slice(0, 19),
    fechaFin: valores.fechaFin ? desdeInputFechaHora(valores.fechaFin) : new Date().toISOString().slice(0, 19),
    estado: valores.estado,
    cupo: Number.isFinite(valores.cupo) ? valores.cupo : 0,
    lugar: valores.lugar || null,
    modalidad: valores.modalidad,
    dificultad: valores.dificultad,
    categorias: categorias.filter((c) => valores.categoriaIds?.includes(c.id)),
    insignias: insignias.filter((i) => valores.insigniaIds?.includes(i.id)),
    inscritos: existente.data?.inscritos ?? 0,
    cuposDisponibles: Math.max(0, (valores.cupo || 0) - (existente.data?.inscritos ?? 0)),
  }

  const alternar = (lista: number[], valor: number) =>
    lista.includes(valor) ? lista.filter((x) => x !== valor) : [...lista, valor]

  return (
    <form onSubmit={handleSubmit(enviar)} noValidate className={styles.pantalla}>
      <BackLink to="/organizador/eventos" texto="Volver a mis eventos" />
      <PageHeader
        titulo={id ? 'Editar evento' : 'Nuevo evento'}
        subtitulo="Llena los datos del evento. Puedes guardarlo como borrador y publicarlo después."
        acciones={
          <>
            <Link to="/organizador/eventos" className={`${boton.boton} ${boton.secundario} ${boton.m}`}>
              Cancelar
            </Link>
            <Button type="submit" cargando={guardar.isPending}>
              Guardar evento
            </Button>
          </>
        }
      />
      {guardar.error && <Alert tipo="error">{mensajeDeError(guardar.error)}</Alert>}

      <div className={styles.columnas}>
        <div className={styles.formulario}>
          <section className={`tarjeta ${styles.seccion}`}>
            <h2>Información general</h2>
            <Input etiqueta="Nombre del evento *" maxLength={150} {...register('nombre')} error={errors.nombre?.message} />
            <Textarea etiqueta="Descripción" {...register('descripcion')} />
          </section>

          <section className={`tarjeta ${styles.seccion}`}>
            <h2>Fecha y lugar</h2>
            <div className={styles.fila}>
              <Input etiqueta="Inicio *" type="datetime-local" {...register('fechaInicio')} error={errors.fechaInicio?.message} />
              <Input etiqueta="Fin *" type="datetime-local" {...register('fechaFin')} error={errors.fechaFin?.message} />
            </div>
            <div className={styles.fila}>
              <Input etiqueta="Lugar" maxLength={200} {...register('lugar')} error={errors.lugar?.message} />
              <div className={styles.cupo}>
                <Input etiqueta="Cupo *" type="number" min={0} {...register('cupo', { valueAsNumber: true })} error={errors.cupo?.message} />
              </div>
            </div>
          </section>

          <section className={`tarjeta ${styles.seccion}`}>
            <h2>Clasificación</h2>
            <div className={styles.fila}>
              <div className={styles.campo}>
                <span className={styles.etiqueta}>Modalidad *</span>
                <Controller
                  control={control}
                  name="modalidad"
                  render={({ field }) => (
                    <Segmented bloque etiqueta="Modalidad" valor={field.value} onChange={field.onChange} opciones={MODALIDADES.map((m) => ({ valor: m, texto: MODALIDAD[m] }))} />
                  )}
                />
              </div>
              <div className={styles.campo}>
                <span className={styles.etiqueta}>Dificultad *</span>
                <Controller
                  control={control}
                  name="dificultad"
                  render={({ field }) => (
                    <Segmented bloque etiqueta="Dificultad" valor={field.value} onChange={field.onChange} opciones={DIFICULTADES.map((d) => ({ valor: d, texto: DIFICULTAD[d] }))} />
                  )}
                />
              </div>
            </div>
            <div className={styles.fila}>
              <div className={styles.estado}>
                <Select etiqueta="Estado *" {...register('estado')}>
                  {ESTADOS_EVENTO.map((e) => (
                    <option key={e} value={e}>
                      {ESTADO_EVENTO[e].texto}
                    </option>
                  ))}
                </Select>
              </div>
              <div className={styles.campo}>
                <span className={styles.etiqueta}>Categorías</span>
                <Controller
                  control={control}
                  name="categoriaIds"
                  render={({ field }) => (
                    <div className={styles.categorias}>
                      {categorias.length === 0 && <span className="texto-secundario">No hay categorías. Créalas en Categorías.</span>}
                      {categorias.map((c) => {
                        const activa = field.value.includes(c.id)
                        return (
                          <button
                            key={c.id}
                            type="button"
                            className={`${styles.categoria} ${activa ? styles.categoriaActiva : ''}`}
                            onClick={() => field.onChange(alternar(field.value, c.id))}
                            aria-pressed={activa}
                          >
                            {c.nombre}
                            {activa && <X size={12} />}
                          </button>
                        )
                      })}
                    </div>
                  )}
                />
              </div>
            </div>
          </section>

          <section className={`tarjeta ${styles.seccion}`}>
            <div className={styles.cabecera}>
              <h2>Insignias que otorga</h2>
              <span className="texto-secundario">Se entregan al registrar la asistencia</span>
            </div>
            <Controller
              control={control}
              name="insigniaIds"
              render={({ field }) => (
                <div className={styles.insignias}>
                  {insignias.length === 0 && <span className="texto-secundario">No hay insignias. Créalas en Insignias.</span>}
                  {insignias.map((i) => {
                    const activa = field.value.includes(i.id)
                    return (
                      <button
                        key={i.id}
                        type="button"
                        className={`${styles.insignia} ${activa ? styles.insigniaActiva : ''}`}
                        onClick={() => field.onChange(alternar(field.value, i.id))}
                        aria-pressed={activa}
                      >
                        <Checkbox marcada={activa} />
                        <InsigniaIcono icono={i.icono} tamano={36} />
                        <span className={styles.insigniaTexto}>
                          <strong>{i.nombre}</strong>
                          {i.descripcion && <span className="texto-secundario">{i.descripcion}</span>}
                        </span>
                        <Chip tono={activa ? 'oro' : 'gris'} punto={false}>
                          +{i.puntos} pts
                        </Chip>
                      </button>
                    )
                  })}
                </div>
              )}
            />
          </section>
        </div>

        <aside className={styles.previa}>
          <span className="overline">Vista previa</span>
          <EventCard evento={vistaPrevia} />
          <p className="texto-secundario" style={{ fontSize: 13 }}>
            Así lo verán los alumnos en Inicio. Un evento en Borrador no aparece en el catálogo.
          </p>
          <Alert tipo="aviso">Los campos con * son obligatorios. El fin debe ser posterior al inicio y el cupo no puede ser negativo.</Alert>
        </aside>
      </div>

      <ConfirmarSalida activo={isDirty && !guardado} />
      <ConfirmDialog
        abierto={!!porCancelar}
        peligro
        titulo="¿Cancelar este evento?"
        mensaje={`"${porCancelar?.nombre}" quedará como Cancelado. Los alumnos ya no podrán inscribirse ni registrar su asistencia.`}
        textoConfirmar="Sí, cancelar evento"
        textoCancelar="No, regresar"
        cargando={guardar.isPending}
        onConfirmar={() => {
          guardarDatos(porCancelar!)
          setPorCancelar(null)
        }}
        onCancelar={() => setPorCancelar(null)}
      />
    </form>
  )
}
