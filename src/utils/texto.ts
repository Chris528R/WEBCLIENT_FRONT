/** "Luca", "Barcenas" → "LB" */
export function iniciales(nombre: string, apellido = ''): string {
  return `${nombre.trim().charAt(0)}${apellido.trim().charAt(0)}`.toUpperCase()
}
