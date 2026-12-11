import { useState } from 'react'
import { Eye, FileText, Image, Link2, Paperclip, Trash2, Upload, Video, type LucideIcon } from 'lucide-react'
import { evidenciasApi } from '../../../api/evidencias.api'
import { mensajeDeError } from '../../../api/client'
import { Alert } from '../../../components/ui/Alert'
import { Button } from '../../../components/ui/Button'
import { ConfirmDialog } from '../../../components/ui/ConfirmDialog'
import { Input, Select } from '../../../components/ui/Field'
import { IconTile } from '../../../components/ui/IconTile'
import { useEliminarEvidencia, useEvidencias, useSubirEvidencia } from '../../../hooks/useEvidencias'
import { TIPOS_EVIDENCIA, type Evidencia, type TipoEvidencia } from '../../../types'
import { TIPO_EVIDENCIA } from '../../../utils/estados'
import { formatFecha } from '../../../utils/fechas'
import styles from './Detalle.module.css'

const ICONO: Record<TipoEvidencia, LucideIcon> = {
  IMAGEN: Image,
  DOCUMENTO: FileText,
  VIDEO: Video,
  ENLACE: Link2,
  OTRO: Paperclip,
}

const MAX_BYTES = 10 * 1024 * 1024 // igual que spring.servlet.multipart.max-file-size

export function EvidenciasCard({ idInscripcion }: { idInscripcion: number }) {
  const { data: evidencias = [] } = useEvidencias(idInscripcion)
  const subir = useSubirEvidencia()
  const eliminar = useEliminarEvidencia(idInscripcion)
  const [tipo, setTipo] = useState<TipoEvidencia>('IMAGEN')
  const [descripcion, setDescripcion] = useState('')
  const [archivo, setArchivo] = useState<File | null>(null)
  const [aviso, setAviso] = useState<string | null>(null)
  const [porBorrar, setPorBorrar] = useState<Evidencia | null>(null)

  const elegir = (f: File | undefined) => {
    setAviso(null)
    if (!f) return
    if (f.size > MAX_BYTES) {
      setAviso('El archivo pesa más de 10 MB.')
      return
    }
    setArchivo(f)
  }

  const enviar = () => {
    if (!archivo) return
    subir.mutate(
      { idInscripcion, tipo, descripcion: descripcion.trim() || undefined, archivo },
      {
        onSuccess: () => {
          setArchivo(null)
          setDescripcion('')
        },
      },
    )
  }

  const ver = async (e: Evidencia) => {
    try {
      const url = await evidenciasApi.archivoUrl(e.id)
      window.open(url, '_blank', 'noopener')
    } catch (err) {
      setAviso(mensajeDeError(err))
    }
  }

  return (
    <section className={`tarjeta ${styles.accion}`}>
      <div className={styles.cabecera}>
        <h3>Mis evidencias</h3>
        <span className="texto-secundario" style={{ fontSize: 12 }}>
          {evidencias.length} {evidencias.length === 1 ? 'archivo' : 'archivos'}
        </span>
      </div>

      <Select etiqueta="Tipo de evidencia" value={tipo} onChange={(e) => setTipo(e.target.value as TipoEvidencia)}>
        {TIPOS_EVIDENCIA.map((t) => (
          <option key={t} value={t}>
            {TIPO_EVIDENCIA[t]}
          </option>
        ))}
      </Select>

      <label
        className={styles.zona}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault()
          elegir(e.dataTransfer.files[0])
        }}
      >
        <Upload size={24} />
        <strong>{archivo ? archivo.name : 'Arrastra un archivo o haz clic'}</strong>
        <span>Imagen, documento o video · máx. 10 MB</span>
        <input type="file" className={styles.archivoOculto} onChange={(e) => elegir(e.target.files?.[0])} />
      </label>

      <Input
        etiqueta="Descripción (opcional)"
        maxLength={2000}
        value={descripcion}
        onChange={(e) => setDescripcion(e.target.value)}
      />

      {aviso && <Alert tipo="aviso">{aviso}</Alert>}
      {(subir.error || eliminar.error) && <Alert tipo="error">{mensajeDeError(subir.error ?? eliminar.error)}</Alert>}

      <Button variante="secundario" bloque disabled={!archivo} cargando={subir.isPending} onClick={enviar}>
        Subir evidencia
      </Button>

      {evidencias.length > 0 && (
        <ul className={styles.evidencias}>
          {evidencias.map((e) => (
            <li key={e.id} className={styles.evidencia}>
              <IconTile icono={ICONO[e.tipo]} tono="teal" tamano={36} />
              <div className={styles.evidenciaTexto}>
                <strong title={e.nombreArchivo}>{e.nombreArchivo}</strong>
                <span>
                  {TIPO_EVIDENCIA[e.tipo]} · {formatFecha(e.fechaSubida)}
                </span>
              </div>
              <button className={styles.iconoBoton} onClick={() => ver(e)} aria-label="Ver archivo" title="Ver archivo">
                <Eye size={18} />
              </button>
              <button
                className={`${styles.iconoBoton} ${styles.iconoPeligro}`}
                onClick={() => setPorBorrar(e)}
                aria-label="Eliminar evidencia"
                title="Eliminar"
              >
                <Trash2 size={18} />
              </button>
            </li>
          ))}
        </ul>
      )}

      <ConfirmDialog
        abierto={!!porBorrar}
        peligro
        titulo="¿Eliminar esta evidencia?"
        mensaje={`Se borrará "${porBorrar?.nombreArchivo}". Esta acción no se puede deshacer.`}
        textoConfirmar="Sí, eliminar"
        textoCancelar="Cancelar"
        cargando={eliminar.isPending}
        onConfirmar={() => eliminar.mutate(porBorrar!.id, { onSettled: () => setPorBorrar(null) })}
        onCancelar={() => setPorBorrar(null)}
      />
    </section>
  )
}
