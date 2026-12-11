import { Outlet } from 'react-router-dom'
import { Sidebar } from '../components/ui/Sidebar'
import styles from './AppLayout.module.css'

/** Layout con menú lateral para alumno y organizador. */
export function AppLayout() {
  return (
    <div className={styles.app}>
      <Sidebar />
      <main className={styles.contenido}>
        <Outlet />
      </main>
    </div>
  )
}
