import { useSyncExternalStore } from 'react'
import { getIconStyle, subscribeIconStyle, typeBadgeHtml } from '../data/eventIcons'
import { typeLabel } from '../data/eventTypes'

/** Estilo de iconos actual (plano o 3D); re-renderiza cuando cambia. */
export function useIconStyle() {
  return useSyncExternalStore(subscribeIconStyle, getIconStyle)
}

/**
 * Insignia redonda del tipo de desastre (la misma del mapa). El HTML sale de
 * constantes propias (`eventIcons.ts`), nunca de datos de las fuentes.
 */
export default function TypeBadge({ type, size = 22, className = '' }: { type: string; size?: number; className?: string }) {
  const style = useIconStyle()
  return (
    <span
      className={`inline-flex shrink-0 ${className}`}
      title={typeLabel(type)}
      dangerouslySetInnerHTML={{ __html: typeBadgeHtml(type, size, style) }}
    />
  )
}
