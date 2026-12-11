import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Link, useNavigate } from 'react-router-dom'
import { mensajeDeError } from '../../api/client'
import { useAuth } from '../../auth/useAuth'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Field'
import { rutaInicio } from '../../utils/rutas'
import { AuthSplit } from './AuthSplit'
import styles from './AuthSplit.module.css'

// Mismas reglas que el backend: nombre y apellido ≤ 100, correo ≤ 150, contraseña ≥ 8.
const esquema = z
  .object({
    nombre: z.string().trim().min(1, 'Escribe tu nombre').max(100, 'Máximo 100 caracteres'),
    apellido: z.string().trim().min(1, 'Escribe tu apellido').max(100, 'Máximo 100 caracteres'),
    correo: z.email('Escribe un correo válido').max(150, 'Máximo 150 caracteres'),
    password: z.string().min(8, 'Mínimo 8 caracteres'),
    confirmar: z.string(),
  })
  .refine((d) => d.password === d.confirmar, {
    message: 'Las contraseñas no coinciden',
    path: ['confirmar'],
  })
type Datos = z.infer<typeof esquema>

export default function Registro() {
  const { registro } = useAuth()
  const navigate = useNavigate()
  const [error, setError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Datos>({ resolver: zodResolver(esquema) })

  const enviar = async ({ nombre, apellido, correo, password }: Datos) => {
    setError(null)
    try {
      const usuario = await registro({ nombre, apellido, correo, password })
      navigate(rutaInicio(usuario.rol), { replace: true })
    } catch (e) {
      setError(mensajeDeError(e))
    }
  }

  return (
    <AuthSplit
      titulo="Crea tu cuenta"
      subtitulo="Regístrate como alumno para inscribirte a los eventos. Los organizadores reciben su cuenta de un administrador."
    >
      <form onSubmit={handleSubmit(enviar)} className={styles.formulario} noValidate>
        {error && <Alert tipo="error">{error}</Alert>}
        <div className={styles.fila}>
          <Input etiqueta="Nombre" autoComplete="given-name" {...register('nombre')} error={errors.nombre?.message} />
          <Input etiqueta="Apellido" autoComplete="family-name" {...register('apellido')} error={errors.apellido?.message} />
        </div>
        <Input etiqueta="Correo" type="email" autoComplete="email" {...register('correo')} error={errors.correo?.message} />
        <Input etiqueta="Contraseña" type="password" autoComplete="new-password" ayuda="Mínimo 8 caracteres." {...register('password')} error={errors.password?.message} />
        <Input etiqueta="Confirmar contraseña" type="password" autoComplete="new-password" {...register('confirmar')} error={errors.confirmar?.message} />
        <Button type="submit" bloque cargando={isSubmitting}>
          Crear cuenta
        </Button>
        <p className={styles.pie}>
          ¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link>
        </p>
      </form>
    </AuthSplit>
  )
}
