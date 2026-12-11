import { NavLink } from 'react-router-dom'
import {
  Award,
  CalendarDays,
  ClipboardList,
  House,
  LayoutDashboard,
  LogOut,
  Tag,
  User,
  type LucideIcon,
} from 'lucide-react'
import { useAuth } from '../../auth/useAuth'
import type { Rol } from '../../types'
import { ROL } from '../../utils/estados'
import { iniciales } from '../../utils/texto'
import { Logo } from './Logo'
import styles from './Sidebar.module.css'

interface Item {
  texto: string
  ruta: string
  icono: LucideIcon
  /** true = solo se marca activo en la ruta exacta. */
  exacta?: boolean
}

const MENU: Record<Rol, Item[]> = {
  ALUMNO: [
    { texto: 'Inicio', ruta: '/eventos', icono: House },
    { texto: 'Mis inscripciones', ruta: '/mis-inscripciones', icono: ClipboardList },
    { texto: 'Mi perfil', ruta: '/perfil', icono: User },
  ],
  ORGANIZADOR: [
    { texto: 'Panel', ruta: '/organizador', icono: LayoutDashboard, exacta: true },
    { texto: 'Mis eventos', ruta: '/organizador/eventos', icono: CalendarDays },
    { texto: 'Categorías', ruta: '/organizador/categorias', icono: Tag },
    { texto: 'Insignias', ruta: '/organizador/insignias', icono: Award },
    { texto: 'Mi perfil', ruta: '/organizador/perfil', icono: User },
  ],
}

export function Sidebar() {
  const { usuario, logout } = useAuth()
  if (!usuario) return null

  return (
    <aside className={styles.sidebar}>
      <div className={styles.marca}>
        <Logo tamano={40} />
      </div>

      <span className={`overline ${styles.seccion}`}>Menú</span>
      <nav className={styles.nav}>
        {MENU[usuario.rol].map(({ texto, ruta, icono: Icono, exacta }) => (
          <NavLink
            key={ruta}
            to={ruta}
            end={exacta}
            className={({ isActive }) => `${styles.item} ${isActive ? styles.activo : ''}`}
          >
            <Icono size={20} />
            {texto}
          </NavLink>
        ))}
      </nav>

      <div className={styles.usuario}>
        <span className={styles.avatar}>{iniciales(usuario.nombre, usuario.apellido)}</span>
        <div className={styles.datos}>
          <strong>
            {usuario.nombre} {usuario.apellido.charAt(0)}.
          </strong>
          <span>{ROL[usuario.rol]}</span>
        </div>
        <button className={styles.salir} onClick={logout} aria-label="Cerrar sesión" title="Cerrar sesión">
          <LogOut size={18} />
        </button>
      </div>
    </aside>
  )
}
