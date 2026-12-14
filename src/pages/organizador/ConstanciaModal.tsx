import { useState } from 'react'
import { Eye, FileBadge, FileText, Trash2, Upload } from 'lucide-react'
import { constanciasApi } from '../../api/constancias.api'
import { esEndpointFaltante, mensajeDeError } from '../../api/client'
import { Alert } from '../../components/ui/Alert'
import { Avatar } from '../../components/ui/Avatar'
import { Button } from '../../components/ui/Button'
import { IconTile } from '../../components/ui/IconTile'
import { Modal } from '../../components/ui/Modal'
import { Spinner } from '../../components/ui/Spinner'
import { useConstancia, useEliminarConstancia, useSubirConstancia } from '../../hooks/useConstancias'
import { abrirEnPestana, esPdf, formatTamano } from '../../utils/archivos'
import { formatFecha } from '../../utils/fechas'
import styles from './ConstanciaModal.module.css'

const MAX_BYTES = 10 * 1024 * 1024 // igual que spring.servlet.multipart.max-file-size

interface Props {
  idInscripcion: number
  nombreAlumno: string
  nombreEvento: string
  onCerrar: () => void
}

/**
 * Constancia de asistencia de un alumno. Si el organizador no sube un PDF, el backend genera
 * una predeterminada; aquí se puede ver, sustituir por un PDF propio, reemplazar o eliminar.
 * Se monta con key={idInscripcion} para que cada alumno empiece con el formulario limpio.
 */
export function ConstanciaModal({ idInscripcion, nombreAlumno, nombreEvento, onCerrar }: Props) {
  const constancia = useConstancia(idInscripcion)
  const subir = useSubirConstancia(idInscripcion)
  const eliminar = useEliminarConstancia(idInscripcion)
  const [archivo, setArchivo] = useState<File | null>(null)
  const [aviso, setAviso] = useState<string | null>(null)
  const [exito, setExito] = useState<string | null>(null)
  const [confirmandoBorrado, setConfirmandoBorrado] = useState(false)

  const actual = constancia.data
  const subida = actual && !actual.generada ? actual : null
  const ocupado = subir.isPending || eliminar.isPending
  const faltaEndpoint = esEndpointFaltante(constancia.error)

  const elegir = (f: File | undefined) => {
    setAviso(null)
    setExito(null)
    if (!f) return
    if (!esPdf(f)) {
      setAviso('La constancia debe ser un archivo PDF.')
      return
    }
    if (f.size > MAX_BYTES) {
      setAviso('El archivo pesa más de 10 MB.')
      return
    }
    setArchivo(f)
  }

  const enviar = () => {
    if (!archivo) return
    const reemplazo = !!subida
    subir.mutate(archivo, {
      onSuccess: () => {
        setArchivo(null)
        setExito(
          reemplazo
            ? 'Constancia reemplazada. Se avisó al alumno por correo.'
            : 'Constancia subida: sustituye a la predeterminada. Se avisó al alumno por correo.',
        )
      },
    })
  }

  const borrar = () =>
    eliminar.mutate(undefined, {
      onSuccess: () => setExito('Constancia eliminada. El alumno recibirá la constancia predeterminada.'),
      onSettled: () => setConfirmandoBorrado(false),
    })

  const ver = async (cual: 'actual' | 'predeterminada') => {
    setAviso(null)
    try {
      await abrirEnPestana(() =>
        cual === 'actual' ? constanciasApi.archivo(idInscripcion) : constanciasApi.predeterminada(idInscripcion),
      )
    } catch (err) {
      setAviso(mensajeDeError(err))
    }
  }

  return (
    <Modal
      abierto
      onCerrar={ocupado ? () => {} : onCerrar}
      titulo="Constancia de asistencia"
      pie={
        confirmandoBorrado ? (
          <>
            <Button variante="secundario" onClick={() => setConfirmandoBorrado(false)} disabled={eliminar.isPending}>
              No, conservarla
            </Button>
            <Button variante="peligro" onClick={borrar} cargando={eliminar.isPending}>
              Sí, eliminar
            </Button>
          </>
        ) : (
          <>
            <Button variante="secundario" onClick={onCerrar} disabled={ocupado}>
              Cerrar
            </Button>
            <Button variante="acento" onClick={enviar} disabled={!archivo || faltaEndpoint} cargando={subir.isPending}>
              <Upload size={16} /> {subida ? 'Reemplazar constancia' : 'Subir constancia'}
            </Button>
          </>
        )
      }
    >
      <div className={styles.quien}>
        <Avatar nombre={nombreAlumno} tamano={40} />
        <div>
          <strong>{nombreAlumno}</strong>
          <span className="texto-secundario">{nombreEvento}</span>
        </div>
      </div>

      {constancia.isPending && <Spinner texto="Buscando constancia…" />}
      {constancia.error && (
        <Alert tipo={faltaEndpoint ? 'info' : 'error'}>
          {faltaEndpoint
            ? 'El servidor todavía no tiene el endpoint de constancias. Despliega la versión más reciente del backend.'
            : mensajeDeError(constancia.error)}
        </Alert>
      )}

      {actual?.generada && (
        <div className={styles.archivo}>
          <IconTile icono={FileBadge} tono="gris" tamano={36} />
          <div className={styles.archivoTexto}>
            <strong>Constancia predeterminada</strong>
            <span>La genera BitAcora con los datos de la asistencia</span>
          </div>
          <button
            className={styles.iconoBoton}
            onClick={() => ver('actual')}
            aria-label="Ver constancia predeterminada"
            title="Ver constancia predeterminada"
          >
            <Eye size={18} />
          </button>
        </div>
      )}

      {subida && (
        <div className={styles.archivo}>
          <IconTile icono={FileText} tono="teal" tamano={36} />
          <div className={styles.archivoTexto}>
            <strong title={subida.nombreArchivo}>{subida.nombreArchivo}</strong>
            <span>
              PDF · {formatTamano(subida.tamanoBytes ?? 0)}
              {subida.fechaSubida ? ` · subida el ${formatFecha(subida.fechaSubida)}` : ''}
            </span>
          </div>
          <button className={styles.iconoBoton} onClick={() => ver('actual')} aria-label="Ver constancia" title="Ver constancia">
            <Eye size={18} />
          </button>
          <button
            className={`${styles.iconoBoton} ${styles.iconoPeligro}`}
            onClick={() => setConfirmandoBorrado(true)}
            disabled={ocupado}
            aria-label="Eliminar constancia"
            title="Eliminar"
          >
            <Trash2 size={18} />
          </button>
        </div>
      )}
      {subida && (
        <button type="button" className={styles.enlace} onClick={() => ver('predeterminada')}>
          Ver la constancia predeterminada
        </button>
      )}
      {actual === null && <p className="texto-secundario">Este alumno todavía no tiene constancia.</p>}

      {confirmandoBorrado ? (
        <Alert tipo="aviso">
          ¿Eliminar la constancia que subiste para {nombreAlumno}? El alumno recibirá la constancia predeterminada.
        </Alert>
      ) : (
        !faltaEndpoint && (
          <label
            className={styles.zona}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault()
              elegir(e.dataTransfer.files[0])
            }}
          >
            <Upload size={24} />
            <strong>
              {archivo
                ? archivo.name
                : subida
                  ? 'Arrastra el nuevo PDF o haz clic'
                  : 'Arrastra tu propio PDF o haz clic (opcional)'}
            </strong>
            <span>
              Solo PDF · máx. 10 MB
              {subida ? ' · reemplaza la constancia actual' : actual?.generada ? ' · sustituye a la predeterminada' : ''}
            </span>
            <input
              type="file"
              accept="application/pdf,.pdf"
              className={styles.archivoOculto}
              onChange={(e) => {
                elegir(e.target.files?.[0])
                e.target.value = ''
              }}
            />
          </label>
        )
      )}

      {aviso && <Alert tipo="aviso">{aviso}</Alert>}
      {exito && <Alert tipo="info">{exito}</Alert>}
      {(subir.error || eliminar.error) && <Alert tipo="error">{mensajeDeError(subir.error ?? eliminar.error)}</Alert>}
    </Modal>
  )
}
