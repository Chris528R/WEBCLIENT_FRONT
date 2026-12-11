# BitAcora · Frontend

Cliente web de **BitAcora** (Sistema Web de Gestión, Bitácora y Gamificación de Eventos Estudiantiles).
React + Vite + TypeScript. Consume la API de Spring Boot del mismo repositorio.

## Requisitos

- Node.js 20.19 o superior (recomendado 22 LTS)
- El backend corriendo en `http://localhost:8080` (o cambiar `VITE_API_URL`)

## Cómo correrlo

```bash
cd frontend
npm install
npm run dev        # http://localhost:5173
```

Otros comandos:

| Comando | Qué hace |
|---|---|
| `npm run build` | Revisa tipos y genera la versión de producción en `dist/` |
| `npm run preview` | Sirve `dist/` para probar el build |
| `npm run lint` | Revisa el código con ESLint |

## Variables de entorno

| Archivo | Variable | Valor |
|---|---|---|
| `.env.development` | `VITE_API_URL` | `/api/v1` (pasa por el proxy de Vite) |
| `.env.development` | `BACKEND_URL` | Backend al que el proxy reenvía: el desplegado o `http://localhost:8080` |
| `.env.production` | `VITE_API_URL` | `https://gestion-eventos-99fe.foundathyon.dev/api/v1` |

En desarrollo no hace falta configurar CORS en el backend: el navegador le habla a Vite
(`localhost:5173`) y Vite reenvía `/api` al backend. Al desplegar el front, el backend sí debe
incluir la URL del front en `CORS_ALLOWED_ORIGINS`.

## Modo demo

Mientras no existan los endpoints de `/auth`, en `npm run dev` la pantalla de login muestra
**Entrar como alumno** y **Entrar como organizador**. Crean una sesión falsa para navegar por las
pantallas. No aparece en el build de producción.

## Estructura

```
src/
├── api/          Llamadas al backend (solo aquí se usa axios)
├── types/        Tipos que copian los DTOs y enums de Java
├── auth/         Sesión, AuthProvider, useAuth y protección de rutas por rol
├── hooks/        Consultas y mutaciones con TanStack Query
├── layouts/      AppLayout (con menú lateral) y PublicLayout
├── components/
│   ├── ui/       Botón, Chip, Campos, Modal, Sidebar… (página "Fundamentos" de Figma)
│   └── eventos/  Piezas de eventos que se repiten (EventCard)
├── pages/        Una página por pantalla de Figma: publico, alumno, organizador, catalogos
├── router/       Todas las rutas
├── utils/        Fechas, textos y colores de cada estado
└── styles/       Colores y tipografía (tokens.css) y estilos globales
```

## Rutas

| Ruta | Pantalla | Rol |
|---|---|---|
| `/` | Landing | público |
| `/login`, `/registro` | Iniciar sesión, Registro | público |
| `/eventos` | Inicio (catálogo) | alumno |
| `/eventos/:id` | Detalle del evento | alumno |
| `/mis-inscripciones` | Mis inscripciones | alumno |
| `/perfil` | Mi perfil | alumno |
| `/organizador` | Panel | organizador |
| `/organizador/eventos` | Mis eventos | organizador |
| `/organizador/eventos/nuevo` · `/:id/editar` | Crear / editar evento | organizador |
| `/organizador/eventos/:id/pase-lista` | Pase de lista | organizador |
| `/organizador/categorias` | Categorías | organizador |
| `/organizador/insignias` | Insignias | organizador |
| `/organizador/perfil` | Mi perfil | organizador |

Diseño de referencia: archivo de Figma **BitAcora - Pantallas**.
