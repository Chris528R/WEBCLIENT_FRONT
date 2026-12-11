import { TriangleAlert } from 'lucide-react'
import { Button } from './Button'
import { Modal } from './Modal'
import styles from './ConfirmDialog.module.css'

interface Props {
  abierto: boolean
  titulo: string
  mensaje: string
  textoConfirmar?: string
  textoCancelar?: string
  /** Botón rojo para acciones destructivas (cancelar inscripción, eliminar). */
  peligro?: boolean
  cargando?: boolean
  onConfirmar: () => void
  onCancelar: () => void
}

/** Modal de "¿Estás seguro?" (ej. cancelar inscripción en Mis inscripciones). */
export function ConfirmDialog({
  abierto,
  titulo,
  mensaje,
  textoConfirmar = 'Sí, continuar',
  textoCancelar = 'No, regresar',
  peligro = false,
  cargando = false,
  onConfirmar,
  onCancelar,
}: Props) {
  return (
    <Modal
      abierto={abierto}
      onCerrar={onCancelar}
      ancho={460}
      pie={
        <>
          <Button variante="secundario" onClick={onCancelar} disabled={cargando}>
            {textoCancelar}
          </Button>
          <Button variante={peligro ? 'peligro' : 'primario'} onClick={onConfirmar} cargando={cargando}>
            {textoConfirmar}
          </Button>
        </>
      }
    >
      {peligro && (
        <span className={styles.icono}>
          <TriangleAlert size={26} />
        </span>
      )}
      <h2>{titulo}</h2>
      <p className="texto-secundario">{mensaje}</p>
    </Modal>
  )
}
