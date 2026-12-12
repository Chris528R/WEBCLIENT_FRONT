import { useId, useState, type ComponentProps, type ReactNode } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import styles from './Field.module.css'

interface CampoBase {
  etiqueta: string
  /** Mensaje de error (por ejemplo, de react-hook-form o del backend). */
  error?: string
  /** Texto de ayuda debajo del campo. */
  ayuda?: string
}

function Envoltura({
  id,
  etiqueta,
  error,
  ayuda,
  children,
}: CampoBase & { id: string; children: ReactNode }) {
  return (
    <div className={styles.campo}>
      <label htmlFor={id} className={styles.etiqueta}>
        {etiqueta}
      </label>
      {children}
      {error ? (
        <span className={styles.error}>{error}</span>
      ) : (
        ayuda && <span className={styles.ayuda}>{ayuda}</span>
      )}
    </div>
  )
}

/** Uso con react-hook-form: <Input etiqueta="Correo" {...register('correo')} error={errors.correo?.message} /> */
export function Input({ etiqueta, error, ayuda, className = '', ...props }: CampoBase & ComponentProps<'input'>) {
  const id = useId()
  return (
    <Envoltura id={id} etiqueta={etiqueta} error={error} ayuda={ayuda}>
      <input id={id} className={`${styles.control} ${error ? styles.conError : ''} ${className}`} aria-invalid={!!error} {...props} />
    </Envoltura>
  )
}

export function Select({ etiqueta, error, ayuda, className = '', children, ...props }: CampoBase & ComponentProps<'select'>) {
  const id = useId()
  return (
    <Envoltura id={id} etiqueta={etiqueta} error={error} ayuda={ayuda}>
      <select id={id} className={`${styles.control} ${styles.select} ${error ? styles.conError : ''} ${className}`} aria-invalid={!!error} {...props}>
        {children}
      </select>
    </Envoltura>
  )
}

export function Textarea({ etiqueta, error, ayuda, className = '', ...props }: CampoBase & ComponentProps<'textarea'>) {
  const id = useId()
  return (
    <Envoltura id={id} etiqueta={etiqueta} error={error} ayuda={ayuda}>
      <textarea id={id} rows={4} className={`${styles.control} ${styles.area} ${error ? styles.conError : ''} ${className}`} aria-invalid={!!error} {...props} />
    </Envoltura>
  )
}

/** Contraseña con botón de ojo para mostrar u ocultar lo que se escribe. */
export function PasswordInput({ etiqueta, error, ayuda, className = '', ...props }: CampoBase & Omit<ComponentProps<'input'>, 'type'>) {
  const id = useId()
  const [visible, setVisible] = useState(false)
  return (
    <Envoltura id={id} etiqueta={etiqueta} error={error} ayuda={ayuda}>
      <div className={styles.conBoton}>
        <input
          id={id}
          type={visible ? 'text' : 'password'}
          className={`${styles.control} ${error ? styles.conError : ''} ${className}`}
          aria-invalid={!!error}
          {...props}
        />
        <button
          type="button"
          className={styles.ojo}
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
          aria-pressed={visible}
          title={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
        >
          {visible ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
    </Envoltura>
  )
}
