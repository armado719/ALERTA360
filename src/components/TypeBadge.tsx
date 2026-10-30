import { useSyncExternalStore } from 'react'
import { getIconStyle, getIconsAnimated, subscribeIconStyle, typeBadgeHtml } from '../data/eventIcons'
import { typeLabel } from '../data/eventTypes'

/** Estilo de iconos actual (plano o 3D); re-renderiza cuando cambia. */
export function useIconStyle() {
  return useSyncExternalStore(subscribeIconStyle, getIconStyle)
}

/** Si el usuario quiere los iconos animados; re-renderiza cuando cambia. */
export function useIconsAnimated() {
  return useSyncExternalStore(subscribeIconStyle, getIconsAnimated)
}

/**
 * Insignia redonda del tipo de desastre (la misma del mapa). El HTML sale de
 * constantes propias (`eventIcons.ts`), nunca de datos de las fuentes.
 */
export default function TypeBadge({
  type,
  size = 22,
  className = '',
  animated = false,
}: {
  type: string
  size?: number
  className?: string
  /** Fuerza la versión animada aunque el usuario la haya apagado (tarjeta del evento). */
  animated?: boolean
}) {
  const style = useIconStyle()
  const animatedPref = useIconsAnimated()
  return (
    <span
      className={`inline-flex shrink-0 ${className}`}
      title={typeLabel(type)}
      dangerouslySetInnerHTML={{ __html: typeBadgeHtml(type, size, style, animated || animatedPref) }}
    />
  )
}
