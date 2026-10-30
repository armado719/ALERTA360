// Iconos por tipo de desastre. Una sola fuente para el mapa (Leaflet usa HTML
// en texto) y para React (`TypeBadge`).
//
// Son de Meteocons (Bas Milius, MIT; licencia en assets/meteocons/LICENSE),
// copiados al proyecto desde @meteocons/svg-static y @meteocons/svg
// 3.0.0-next.10 para no depender de una versión de prueba. Dos estilos que el
// usuario elige en la leyenda: "flat" (plano, por defecto) y "3d" (Fill, con
// degradados), y aparte si se ven animados (por defecto sí). La tarjeta del
// evento siempre usa la versión animada. Meteocons no tiene sismo: ese glifo es
// propio.

import { typeColor } from './eventTypes'

/** Archivo de Meteocons para cada tipo (sin sismo). */
const METEOCONS: Record<string, string> = {
  volcanic: 'volcano-eruption',
  landslide: 'falling-rocks-alert',
  flood: 'water-alert',
  rain: 'rain',
  storm: 'thunderstorms-rain',
  hurricane: 'hurricane',
  wildfire: 'fire-alert',
  drought: 'sun-hot',
  heatwave: 'thermometer-warmer',
  snow: 'snow',
  dust: 'dust',
}

const STATIC = import.meta.glob('../assets/meteocons/static/*/*.svg', { eager: true, query: '?url', import: 'default' }) as Record<string, string>
const ANIMATED = import.meta.glob('../assets/meteocons/animated/*/*.svg', { eager: true, query: '?url', import: 'default' }) as Record<string, string>

// ---------------------------------------------------------------------------
// Preferencias (por dispositivo: son visuales, no del perfil)
// ---------------------------------------------------------------------------
export type IconStyle = 'flat' | '3d'

const STYLE_KEY = 'alerta360_icon_style'
const ANIMATED_KEY = 'alerta360_icon_animated'
const STYLE_EVENT = 'alerta360:icon-style'

function readStored(key: string): string | null {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

function store(key: string, value: string): void {
  try {
    localStorage.setItem(key, value)
  } catch {
    // Sin almacenamiento el cambio dura hasta recargar.
  }
}

let currentStyle: IconStyle = readStored(STYLE_KEY) === '3d' ? '3d' : 'flat'
// Sin elección guardada, se animan salvo que el sistema pida reducir movimiento.
const storedAnimated = readStored(ANIMATED_KEY)
let currentAnimated =
  storedAnimated !== null
    ? storedAnimated === 'true'
    : !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

export function getIconStyle(): IconStyle {
  return currentStyle
}

export function setIconStyle(style: IconStyle): void {
  if (style === currentStyle) return
  currentStyle = style
  store(STYLE_KEY, style)
  window.dispatchEvent(new Event(STYLE_EVENT))
}

export function getIconsAnimated(): boolean {
  return currentAnimated
}

export function setIconsAnimated(animated: boolean): void {
  if (animated === currentAnimated) return
  currentAnimated = animated
  store(ANIMATED_KEY, String(animated))
  window.dispatchEvent(new Event(STYLE_EVENT))
}

/** Suscripción para `useSyncExternalStore`. */
export function subscribeIconStyle(onChange: () => void): () => void {
  window.addEventListener(STYLE_EVENT, onChange)
  return () => window.removeEventListener(STYLE_EVENT, onChange)
}

// ---------------------------------------------------------------------------
// Insignias
// ---------------------------------------------------------------------------

/** URL del SVG de Meteocons, o undefined si el tipo no tiene (sismo). */
function meteoconUrl(type: string, style: IconStyle, animated: boolean): string | undefined {
  const name = METEOCONS[type]
  if (!name) return undefined
  const folder = style === '3d' ? 'fill' : 'flat'
  const set = animated ? ANIMATED : STATIC
  return set[`../assets/meteocons/${animated ? 'animated' : 'static'}/${folder}/${name}.svg`]
}

// Sismograma sobre el suelo agrietado (24×24), pintado con el color del tipo.
const EARTHQUAKE_GLYPH =
  '<path d="M2 11h3.2l1.8-4.5 3 9 2.6-7 2 4.5 1.6-2H22"/>' +
  '<path d="M4 19.5h6l1.5-1.6L13 19.5h7"/>'

/**
 * Insignia redonda como HTML (la estiliza `.a360-badge`): fondo oscuro, aro
 * interior del color del tipo y el icono de Meteocons encima.
 */
export function typeBadgeHtml(
  type: string,
  size: number,
  style: IconStyle = currentStyle,
  animated: boolean = currentAnimated
): string {
  const color = typeColor(type)
  const url = meteoconUrl(type, style, animated)
  const icon = url
    ? `<img src="${url}" alt="" draggable="false" width="${size}" height="${size}">`
    : `<svg width="${Math.round(size * 0.62)}" height="${Math.round(size * 0.62)}" viewBox="0 0 24 24" fill="none" ` +
      `stroke="${color}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">` +
      `${EARTHQUAKE_GLYPH}</svg>`
  return `<span class="a360-badge" style="--t:${color};width:${size}px;height:${size}px">${icon}</span>`
}
