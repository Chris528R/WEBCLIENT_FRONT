import { useState } from 'react'
import { mensajeDeError } from '../../../api/client'
import { useAuth } from '../../../auth/useAuth'
import { ReviewList } from '../../../components/eventos/ReviewList'
import { Alert } from '../../../components/ui/Alert'
import { Button } from '../../../components/ui/Button'
import { Textarea } from '../../../components/ui/Field'
import { Stars } from '../../../components/ui/Stars'
import { useCrearResena, useResenasEvento } from '../../../hooks/useResenas'
import type { Evento } from '../../../types'
import { promedioResenas } from '../../../utils/resenas'
import styles from './Detalle.module.css'

interface Props {
  evento: Evento
  /** Solo quien ya asistió puede reseñar (regla del backend: 409 si no). */
  puedeResenar: boolean
}

export function ResenasCard({ evento, puedeResenar }: Props) {
  const { usuario } = useAuth()
  const { data: resenas = [] } = useResenasEvento(evento.id)
  const crear = useCrearResena()
  const [calificacion, setCalificacion] = useState(0)
  const [comentario, setComentario] = useState('')

  const yaReseno = resenas.some((r) => r.idUsuario === usuario?.id)
  const prom = promedioResenas(resenas, evento.calificacionPromedio)
  const total = evento.totalResenas ?? resenas.length

  const publicar = () =>
    crear.mutate(
      { idUsuario: usuario!.id, idEvento: evento.id, calificacion, comentario: comentario.trim() || undefined },
      {
        onSuccess: () => {
          setCalificacion(0)
          setComentario('')
        },
      },
    )

  return (
    <section className="tarjeta">
      <div className={styles.seccion}>
        <div className={styles.cabecera}>
          <h2>Reseñas</h2>
          {prom !== null && (
            <div className={styles.resumen}>
              <strong>{prom.toFixed(1)}</strong>
              <div className={styles.resumenTexto}>
                <Stars valor={prom} />
                <span>
                  {total} {total === 1 ? 'reseña' : 'reseñas'}
                </span>
              </div>
            </div>
          )}
        </div>

        {puedeResenar && !yaReseno && (
          <div className={styles.formResena}>
            <h3>Tu reseña</h3>
            <div className={styles.calificacion}>
              <strong>Calificación</strong>
              <Stars valor={calificacion} tamano={24} onChange={setCalificacion} />
              {calificacion > 0 && <span className="texto-secundario">{calificacion} de 5</span>}
            </div>
            <Textarea
              etiqueta="Comentario"
              placeholder="¿Qué te pareció el evento?"
              maxLength={2000}
              value={comentario}
              onChange={(e) => setComentario(e.target.value)}
            />
            {crear.error && <Alert tipo="error">{mensajeDeError(crear.error)}</Alert>}
            <div className={styles.derecha}>
              <Button variante="acento" disabled={calificacion === 0} cargando={crear.isPending} onClick={publicar}>
                Publicar reseña
              </Button>
            </div>
          </div>
        )}

        {!puedeResenar && (
          <Alert>Podrás escribir una reseña cuando el organizador registre tu asistencia.</Alert>
        )}

        <ReviewList resenas={resenas} />
      </div>
    </section>
  )
}
