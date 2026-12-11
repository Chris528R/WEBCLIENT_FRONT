import { useState } from 'react'
import { Award } from 'lucide-react'
import { mensajeDeError } from '../../../api/client'
import { Alert } from '../../../components/ui/Alert'
import { Button } from '../../../components/ui/Button'
import { Chip } from '../../../components/ui/Chip'
import { ConfirmDialog } from '../../../components/ui/ConfirmDialog'
import { ProgressBar } from '../../../components/ui/ProgressBar'
import { useAsistencia } from '../../../hooks/useAsistencias'
import { useCancelarInscripcion, useInscribir } from '../../../hooks/useInscripciones'
import type { Evento, Inscripcion } from '../../../types'
import { ESTADO_INSCRIPCION } from '../../../utils/estados'
import { formatFecha } from '../../../utils/fechas'
import { aceptaInscripciones, puedeCancelar } from '../../../utils/inscripciones'
import styles from './Detalle.module.css'

interface Props {
  evento: Evento
  inscripcion: Inscripcion | undefined
}

/** Tarjeta lateral: cupo + Inscribirme / Cancelar inscripción / Asistencia registrada. */
export function AccionInscripcion({ evento, inscripcion }: Props) {
  const inscribir = useInscribir()
  const cancelar = useCancelarInscripcion()
  const asistencia = useAsistencia(inscripcion?.asistenciaRegistrada ? inscripcion.id : undefined)
  const [confirmando, setConfirmando] = useState(false)
  const error = inscribir.error ?? cancelar.error

  const confirmarCancelacion = () =>
    cancelar.mutate(inscripcion!.id, { onSettled: () => setConfirmando(false) })

  return (
    <section className={`tarjeta ${styles.accion}`}>
      <span className="overline">Cupo</span>
      <div className={styles.cupoNumero}>
        <strong>{evento.inscritos}</strong>
        <span className="texto-secundario">/ {evento.cupo} lugares ocupados</span>
      </div>
      <ProgressBar valor={evento.inscritos} max={evento.cupo} alto={8} />
      <span className={evento.cuposDisponibles > 0 ? styles.disponibles : styles.agotado}>
        {evento.cuposDisponibles > 0 ? `${evento.cuposDisponibles} lugares disponibles` : 'Sin lugares disponibles'}
      </span>
      <div className={styles.divisor} />

      {error && <Alert tipo="error">{mensajeDeError(error)}</Alert>}

      {!inscripcion && (
        <>
          <Button
            variante="acento"
            bloque
            cargando={inscribir.isPending}
            disabled={!aceptaInscripciones(evento)}
            onClick={() => inscribir.mutate(evento.id)}
          >
            {aceptaInscripciones(evento) ? 'Inscribirme' : 'Inscripciones cerradas'}
          </Button>
          {aceptaInscripciones(evento) && (
            <p className={styles.nota}>Puedes cancelar tu inscripción antes de que el organizador registre tu asistencia.</p>
          )}
        </>
      )}

      {inscripcion && !inscripcion.asistenciaRegistrada && (
        <>
          <div>
            <Chip tono={ESTADO_INSCRIPCION[inscripcion.estado].tono}>
              Inscripción {ESTADO_INSCRIPCION[inscripcion.estado].texto.toLowerCase()}
            </Chip>
          </div>
          <p className={styles.nota}>Te inscribiste el {formatFecha(inscripcion.fechaInscripcion)}.</p>
          <Alert>El organizador registrará tu asistencia el día del evento.</Alert>
          {puedeCancelar(inscripcion) && (
            <Button variante="peligro" bloque onClick={() => setConfirmando(true)}>
              Cancelar inscripción
            </Button>
          )}
        </>
      )}

      {inscripcion?.asistenciaRegistrada && (
        <>
          <div>
            <Chip tono="teal">Asistencia registrada</Chip>
          </div>
          {asistencia.data && (
            <p className={styles.nota}>
              {formatFecha(asistencia.data.fechaRegistro)} · Verificación: {asistencia.data.metodoVerificacion}
            </p>
          )}
          {evento.insignias.length > 0 && (
            <div className={styles.premios}>
              <strong>
                Ganaste {evento.insignias.length} {evento.insignias.length === 1 ? 'insignia' : 'insignias'} · +
                {evento.insignias.reduce((s, i) => s + i.puntos, 0)} pts
              </strong>
              {evento.insignias.map((i) => (
                <span key={i.id} className={styles.premio}>
                  <Award size={16} /> {i.nombre}
                </span>
              ))}
            </div>
          )}
        </>
      )}

      <ConfirmDialog
        abierto={confirmando}
        peligro
        titulo="¿Cancelar tu inscripción?"
        mensaje={`Vas a liberar tu lugar en ${evento.nombre}. Si cambias de opinión tendrás que inscribirte de nuevo y dependerá de que aún haya cupo.`}
        textoConfirmar="Sí, cancelar"
        textoCancelar="No, mantener"
        cargando={cancelar.isPending}
        onConfirmar={confirmarCancelacion}
        onCancelar={() => setConfirmando(false)}
      />
    </section>
  )
}
