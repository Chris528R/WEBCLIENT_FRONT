/** 245760 → "240 KB" */
export function formatTamano(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

/**
 * Abre un archivo que se descarga con el token (Blob) en otra pestaña.
 * La pestaña se abre antes de esperar la descarga: si se abriera después del await,
 * el navegador la bloquearía como ventana emergente.
 */
export async function abrirEnPestana(obtener: () => Promise<Blob>): Promise<void> {
  const pestana = window.open('', '_blank')
  try {
    const url = URL.createObjectURL(await obtener())
    if (pestana) {
      pestana.opener = null
      pestana.location.href = url
    } else {
      window.open(url, '_blank', 'noopener')
    }
    setTimeout(() => URL.revokeObjectURL(url), 60_000)
  } catch (error) {
    pestana?.close()
    throw error
  }
}

/** Guarda un Blob en la computadora con el nombre indicado. */
export function guardarArchivo(blob: Blob, nombre: string): void {
  const url = URL.createObjectURL(blob)
  const enlace = document.createElement('a')
  enlace.href = url
  enlace.download = nombre
  document.body.appendChild(enlace)
  enlace.click()
  enlace.remove()
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
}

/** true si el archivo parece PDF (por tipo o extensión). El backend revisa el contenido de verdad. */
export function esPdf(archivo: File): boolean {
  return archivo.type === 'application/pdf' || archivo.name.toLowerCase().endsWith('.pdf')
}
