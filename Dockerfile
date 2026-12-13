# syntax=docker/dockerfile:1

# ---------- Etapa 1: build (Node compila el front con Vite) ----------
FROM node:22-alpine AS build
WORKDIR /app

# Primero solo package.json y el lock: la capa de dependencias se reutiliza
# mientras no cambien las dependencias
COPY package.json package-lock.json ./
RUN npm ci

COPY . .

# En producción el front llama a la API en su mismo dominio (/api/v1);
# nginx reenvía esas peticiones al backend (ver nginx.conf)
ENV VITE_API_URL=/api/v1
RUN npm run build

# ---------- Etapa 2: runtime (solo nginx con los archivos compilados) ----------
FROM nginx:1.27-alpine

# La imagen de nginx sustituye ${PORT} y ${BACKEND_URL} en esta plantilla al arrancar
COPY nginx.conf /etc/nginx/templates/default.conf.template
COPY --from=build /app/dist /usr/share/nginx/html

# Valores por defecto; la plataforma puede sobrescribirlos con variables de entorno
ENV PORT=8080
ENV BACKEND_URL=https://gestion-eventos-99fe.foundathyon.dev

EXPOSE 8080
