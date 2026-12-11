import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { mensajeDeError } from '../../api/client'
import { useAuth } from '../../auth/useAuth'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Field'
import { rutaInicio } from '../../utils/rutas'
import { AuthSplit } from './AuthSplit'
import styles from './AuthSplit.module.css'

const esquema = z.object({
  correo: z.email('Escribe un correo válido'),
  password: z.string().min(1, 'Escribe tu contraseña'),
})
type Datos = z.infer<typeof esquema>

export default function Login() {
  const { login, entrarDemo } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const desde = (location.state as { desde?: string } | null)?.desde
  const [error, setError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Datos>({ resolver: zodResolver(esquema) })

  const enviar = async (datos: Datos) => {
    setError(null)
    try {
      const usuario = await login(datos)
      navigate(desde ?? rutaInicio(usuario.rol), { replace: true })
    } catch (e) {
      setError(mensajeDeError(e))
    }
  }

  return (
    <AuthSplit
      titulo="Inicia sesión"
      subtitulo="Entra con tu correo. Te llevaremos a tu menú de alumno u organizador según tu cuenta."
    >
      <form onSubmit={handleSubmit(enviar)} className={styles.formulario} noValidate>
        {error && <Alert tipo="error">{error}</Alert>}
        <Input etiqueta="Correo" type="email" autoComplete="email" placeholder="tu.correo@alumno.ipn.mx" {...register('correo')} error={errors.correo?.message} />
        <Input etiqueta="Contraseña" type="password" autoComplete="current-password" {...register('password')} error={errors.password?.message} />
        <Button type="submit" bloque cargando={isSubmitting}>
          Iniciar sesión
        </Button>
        <p className={styles.pie}>
          ¿No tienes cuenta? <Link to="/registro">Regístrate</Link>
        </p>
      </form>

      {import.meta.env.DEV && (
        <div className={styles.demo}>
          <span className="overline">Modo demo · solo en desarrollo</span>
          <p className="texto-secundario">
            Entra sin backend de login para avanzar con las pantallas mientras se terminan los endpoints de /auth.
          </p>
          <div className={styles.demoBotones}>
            <Button variante="secundario" tamano="s" onClick={() => entrarDemo('ALUMNO')}>
              Entrar como alumno
            </Button>
            <Button variante="secundario" tamano="s" onClick={() => entrarDemo('ORGANIZADOR')}>
              Entrar como organizador
            </Button>
          </div>
        </div>
      )}
    </AuthSplit>
  )
}
