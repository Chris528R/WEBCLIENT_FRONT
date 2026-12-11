import { createBrowserRouter } from 'react-router-dom'
import { RedirectIfAuth } from '../auth/RedirectIfAuth'
import { RequireRole } from '../auth/RequireRole'
import { AppLayout } from '../layouts/AppLayout'
import { PublicLayout } from '../layouts/PublicLayout'
import DetalleEvento from '../pages/alumno/DetalleEvento'
import Inicio from '../pages/alumno/Inicio'
import MisInscripciones from '../pages/alumno/MisInscripciones'
import Perfil from '../pages/alumno/Perfil'
import Categorias from '../pages/catalogos/Categorias'
import Insignias from '../pages/catalogos/Insignias'
import NoEncontrada from '../pages/NoEncontrada'
import EventoForm from '../pages/organizador/EventoForm'
import MisEventos from '../pages/organizador/MisEventos'
import Panel from '../pages/organizador/Panel'
import PaseLista from '../pages/organizador/PaseLista'
import Landing from '../pages/publico/Landing'
import Login from '../pages/publico/Login'
import Registro from '../pages/publico/Registro'

export const router = createBrowserRouter([
  // ---------- Público
  {
    element: <PublicLayout />,
    children: [
      { path: '/', element: <Landing /> },
      {
        element: <RedirectIfAuth />,
        children: [
          { path: '/login', element: <Login /> },
          { path: '/registro', element: <Registro /> },
        ],
      },
    ],
  },

  // ---------- Alumno
  {
    element: <RequireRole roles={['ALUMNO']} />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { path: '/eventos', element: <Inicio /> },
          { path: '/eventos/:id', element: <DetalleEvento /> },
          { path: '/mis-inscripciones', element: <MisInscripciones /> },
          { path: '/perfil', element: <Perfil /> },
        ],
      },
    ],
  },

  // ---------- Organizador
  {
    element: <RequireRole roles={['ORGANIZADOR']} />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { path: '/organizador', element: <Panel /> },
          { path: '/organizador/eventos', element: <MisEventos /> },
          { path: '/organizador/eventos/nuevo', element: <EventoForm /> },
          { path: '/organizador/eventos/:id/editar', element: <EventoForm /> },
          { path: '/organizador/eventos/:id/pase-lista', element: <PaseLista /> },
          { path: '/organizador/categorias', element: <Categorias /> },
          { path: '/organizador/insignias', element: <Insignias /> },
          { path: '/organizador/perfil', element: <Perfil /> },
        ],
      },
    ],
  },

  { path: '*', element: <NoEncontrada /> },
])
