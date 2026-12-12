import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Award, CircleCheck, Lock, Mail, Star } from 'lucide-react'
import { esEndpointFaltante, mensajeDeError } from '../../api/client'
import { useAuth } from '../../auth/useAuth'
import { Alert } from '../../components/ui/Alert'
import { Avatar } from '../../components/ui/Avatar'
import { Button } from '../../components/ui/Button'
import { Chip } from '../../components/ui/Chip'
import { ConfirmarSalida } from '../../components/ui/ConfirmarSalida'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog'
import { Input } from '../../components/ui/Field'
import { IconTile } from '../../components/ui/IconTile'
import { PageHeader } from '../../components/ui/PageHeader'
import { StatCard } from '../../components/ui/StatCard'
import { useInsignias } from '../../hooks/useCatalogos'
import { useMisInscripciones } from '../../hooks/useInscripciones'
import { useActualizarUsuario, useInsigniasUsuario } from '../../hooks/useUsuario'
import { ROL } from '../../utils/estados'
import { formatFecha } from '../../utils/fechas'
import styles from './Perfil.module.css'

const esquema = z.object({
  nombre: z.string().trim().min(1, 'Escribe tu nombre').max(100, 'Máximo 100 caracteres'),
  apellido: z.string().trim().min(1, 'Escribe tu apellido').max(100, 'Máximo 100 caracteres'),
  correo: z.email('Escribe un correo válido').max(150, 'Máximo 150 caracteres'),
})
type Datos = z.infer<typeof esquema>

/** Pantalla 07. El organizador usa la misma pantalla sin puntos ni insignias. */
export default function Perfil() {
  const { usuario } = useAuth()
  const esAlumno = usuario?.rol === 'ALUMNO'
  const actualizar = useActualizarUsuario()
  const { data: catalogo = [] } = useInsignias()
  const ganadas = useInsigniasUsuario(esAlumno ? usuario?.id : undefined)
  const { data: inscripciones = [] } = useMisInscripciones()
  const [porConfirmar, setPorConfirmar] = useState<Datos | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
    reset,
  } = useForm<Datos>({
    resolver: zodResolver(esquema),
    values: usuario ? { nombre: usuario.nombre, apellido: usuario.apellido, correo: usuario.correo } : undefined,
  })

  if (!usuario) return null

  const guardarDatos = (datos: Datos) =>
    actualizar.mutate({ id: usuario.id, datos }, { onSuccess: (u) => reset({ nombre: u.nombre, apellido: u.apellido, correo: u.correo }) })

  // El correo es con lo que se inicia sesión: si cambia, se pide confirmación.
  const guardar = (datos: Datos) => {
    if (datos.correo.trim().toLowerCase() !== usuario.correo.toLowerCase()) setPorConfirmar(datos)
    else guardarDatos(datos)
  }

  const idsGanadas = new Set(ganadas.data?.insignias.map((i) => i.id))
  const fechaGanada = new Map(ganadas.data?.insignias.map((i) => [i.id, i.fechaObtencion]))
  const asistidos = inscripciones.filter((i) => i.asistenciaRegistrada).length

  return (
    <>
      <PageHeader titulo="Mi perfil" subtitulo={esAlumno ? 'Tus datos, tus puntos y las insignias que has ganado.' : 'Tus datos de organizador.'} />

      <section className={`tarjeta ${styles.resumen}`}>
        <Avatar nombre={usuario.nombre} apellido={usuario.apellido} tamano={88} tono="teal" />
        <div className={styles.identidad}>
          <div className={styles.nombre}>
            <h2>
              {usuario.nombre} {usuario.apellido}
            </h2>
            <Chip tono="teal">{ROL[usuario.rol]}</Chip>
          </div>
          <span className={styles.correo}>
            <Mail size={16} /> {usuario.correo}
          </span>
          <span className={styles.miembro}>Miembro desde el {formatFecha(usuario.fechaRegistro)}</span>
        </div>
      </section>

      {esAlumno && (
        <>
          <div className={styles.stats}>
            <StatCard icono={Star} tono="oro" valor={ganadas.data?.puntosTotales ?? '—'} etiqueta="Puntos totales" />
            <StatCard icono={Award} tono="teal" valor={ganadas.data?.insignias.length ?? '—'} etiqueta="Insignias ganadas" />
            <StatCard icono={CircleCheck} tono="verde" valor={asistidos} etiqueta="Eventos asistidos" />
          </div>

          <section className="tarjeta">
            <div className={styles.seccion}>
              <div className={styles.cabecera}>
                <h2>Mis insignias</h2>
                {ganadas.data && (
                  <strong className="texto-secundario">
                    {ganadas.data.insignias.length} de {catalogo.length} desbloqueadas
                  </strong>
                )}
              </div>
              {ganadas.error && (
                <Alert tipo={esEndpointFaltante(ganadas.error) ? 'info' : 'error'}>
                  {esEndpointFaltante(ganadas.error)
                    ? 'Tus insignias ganadas aparecerán cuando el backend tenga GET /usuarios/{id}/insignias.'
                    : mensajeDeError(ganadas.error)}
                </Alert>
              )}
              <div className={styles.insignias}>
                {catalogo.map((ins) => {
                  const obtenida = idsGanadas.has(ins.id)
                  const fecha = fechaGanada.get(ins.id)
                  return (
                    <div key={ins.id} className={`${styles.insignia} ${obtenida ? styles.obtenida : ''}`}>
                      <IconTile icono={obtenida ? Award : Lock} tono={obtenida ? 'oroSolido' : 'gris'} tamano={64} redondo />
                      <h3 className={obtenida ? '' : styles.bloqueada}>{ins.nombre}</h3>
                      {ins.descripcion && <p className="texto-secundario">{ins.descripcion}</p>}
                      <div className={styles.pie}>
                        <Chip tono={obtenida ? 'oro' : 'gris'} punto={false}>
                          +{ins.puntos} pts
                        </Chip>
                        <span>{obtenida && fecha ? `Obtenida el ${formatFecha(fecha)}` : 'Por desbloquear'}</span>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </section>
        </>
      )}

      <section className="tarjeta">
        <form className={styles.seccion} onSubmit={handleSubmit(guardar)} noValidate>
          <h2>Datos personales</h2>
          {actualizar.error && <Alert tipo="error">{mensajeDeError(actualizar.error)}</Alert>}
          {actualizar.isSuccess && !isDirty && <Alert>Tus datos se guardaron.</Alert>}
          <div className={styles.campos}>
            <Input etiqueta="Nombre" {...register('nombre')} error={errors.nombre?.message} />
            <Input etiqueta="Apellido" {...register('apellido')} error={errors.apellido?.message} />
            <Input etiqueta="Correo" type="email" {...register('correo')} error={errors.correo?.message} />
          </div>
          <div className={styles.derecha}>
            <Button type="submit" disabled={!isDirty} cargando={actualizar.isPending}>
              Guardar cambios
            </Button>
          </div>
        </form>
      </section>
      <ConfirmarSalida activo={isDirty && !actualizar.isPending} />
      <ConfirmDialog
        abierto={!!porConfirmar}
        titulo="¿Cambiar tu correo?"
        mensaje={`A partir de ahora vas a iniciar sesión con ${porConfirmar?.correo}. Revisa que esté bien escrito.`}
        textoConfirmar="Sí, cambiar correo"
        textoCancelar="Revisar"
        cargando={actualizar.isPending}
        onConfirmar={() => {
          guardarDatos(porConfirmar!)
          setPorConfirmar(null)
        }}
        onCancelar={() => setPorConfirmar(null)}
      />
    </>
  )
}
