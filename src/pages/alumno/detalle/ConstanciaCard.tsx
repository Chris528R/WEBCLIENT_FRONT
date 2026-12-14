import { useState } from 'react'
import { Download, Eye, FileText, Hourglass } from 'lucide-react'
import { constanciasApi } from '../../../api/constancias.api'
import { esEndpointFaltante, mensajeDeError } from '../../../api/client'
import { Alert } from '../../../components/ui/Alert'
import { Button } from '../../../components/ui/Button'
import { IconTile } from '../../../components/ui/IconTile'
import { Spinner } from '../../../components/ui/Spinner'
import { useConstancia } from '../../../hooks/useConstancias'
import type { Constancia } from '../../../types'
import { abrirEnPestana, formatTamano, guardarArchivo } from '../../../utils/archivos'
import { formatFecha } from '../../../utils/fechas'
import styles from './Detalle.module.css'

/**
 * Tarjeta lateral del alumno: ver o descargar la constancia de asistencia.
 * Es el PDF que subió el organizador o, si no subió ninguno, la que genera el backend.
 */
function descripcion(c: Constancia): string {
  if (c.generada || c.tamanoBytes === null || c.fechaSubida === null) return 'PDF · generada por BitAcora'
  return `PDF · ${formatTamano(c.tamanoBytes)} · ${formatFecha(c.fechaSubida)}`
}

export function ConstanciaCard({ idInscripcion }: { idInscripcion: number }) {
  const { data: constancia, isPending, error } = useConstancia(idInscripcion)
  const [accion, setAccion] = useState<'ver' | 'descargar' | null>(null)
  const [aviso, setAviso] = useState<string | null>(null)

  const ejecutar = async (tipo: 'ver' | 'descargar') => {
    if (!constancia) return
    setAviso(null)
    setAccion(tipo)
    try {
      if (tipo === 'ver') {
        await abrirEnPestana(() => constanciasApi.archivo(idInscripcion))
      } else {
        guardarArchivo(await constanciasApi.archivo(idInscripcion), constancia.nombreArchivo)
      }
    } catch (err) {
      setAviso(mensajeDeError(err))
    } finally {
      setAccion(null)
    }
  }

  return (
    <section className={`tarjeta ${styles.accion}`}>
      <div className={styles.cabecera}>
        <h3>Constancia de asistencia</h3>
      </div>

      {isPending && <Spinner texto="Buscando tu constancia…" />}

      {error && (
        <Alert tipo={esEndpointFaltante(error) ? 'info' : 'error'}>
          {esEndpointFaltante(error) ? 'Las constancias todavía no están disponibles en el servidor.' : mensajeDeError(error)}
        </Alert>
      )}

      {constancia === null && (
        <div className={styles.evidencia}>
          <IconTile icono={Hourglass} tono="ambar" tamano={36} />
          <div className={styles.evidenciaTexto}>
            <strong>Aún no está disponible</strong>
            <span>El organizador la subirá pronto; te avisaremos por correo.</span>
          </div>
        </div>
      )}

      {constancia && (
        <>
          <div className={styles.evidencia}>
            <IconTile icono={FileText} tono="teal" tamano={36} />
            <div className={styles.evidenciaTexto}>
              <strong title={constancia.nombreArchivo}>{constancia.nombreArchivo}</strong>
              <span>{descripcion(constancia)}</span>
            </div>
          </div>
          {aviso && <Alert tipo="error">{aviso}</Alert>}
          <div className={styles.botonesConstancia}>
            <Button variante="secundario" cargando={accion === 'ver'} disabled={!!accion} onClick={() => ejecutar('ver')}>
              <Eye size={16} /> Ver
            </Button>
            <Button variante="acento" cargando={accion === 'descargar'} disabled={!!accion} onClick={() => ejecutar('descargar')}>
              <Download size={16} /> Descargar
            </Button>
          </div>
        </>
      )}
    </section>
  )
}
