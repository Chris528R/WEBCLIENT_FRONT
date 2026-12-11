import { useState } from 'react'
import { Award } from 'lucide-react'
import { IconTile } from './IconTile'

interface Props {
  /** URL de la imagen (campo icono de la insignia). Si falla o no hay, se usa el ícono dorado. */
  icono: string | null | undefined
  tamano?: number
}

export function InsigniaIcono({ icono, tamano = 56 }: Props) {
  const [fallo, setFallo] = useState(false)
  if (!icono || fallo) return <IconTile icono={Award} tono="oroSolido" tamano={tamano} redondo />
  return (
    <img
      src={icono}
      alt=""
      width={tamano}
      height={tamano}
      style={{ borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }}
      onError={() => setFallo(true)}
    />
  )
}
