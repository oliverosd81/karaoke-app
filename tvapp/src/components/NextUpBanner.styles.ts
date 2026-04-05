/**
 * NextUpBanner.styles.ts
 *
 * Estilos del banner "A continuación" (NextUpBanner).
 * Se posiciona en la esquina inferior izquierda de la pantalla.
 *
 * El efecto visual de neón se logra con tres capas superpuestas:
 *  1. glowBackground: halo difuso exterior (cian, muy expandido)
 *  2. neonBorder: borde luminoso interior (línea fina cian)
 *  3. content: tarjeta de contenido real (encima de las capas decorativas)
 */

import { StyleSheet } from 'react-native'
import { COLORS, FONTS } from '../utils/constants'

export const styles = StyleSheet.create({

  // ── CONTENEDOR PRINCIPAL ─────────────────────────────────────────────────────

  /**
   * Posicionado en la esquina inferior izquierda de la pantalla.
   * overflow: 'hidden' recorta las capas de glow para que no desborden
   * el borde redondeado del contenedor.
   * zIndex: 100 — por encima del contenido normal, debajo de overlays críticos.
   * El translateY y opacity se animan en runtime (NextUpBanner.jsx).
   */
  container: {
    position: 'absolute',
    bottom: 32,
    left: 32,
    borderRadius: 20,
    minWidth: 300,
    maxWidth: 380,
    overflow: 'hidden',
    zIndex: 100,
  },

  // ── CAPAS DECORATIVAS DE NEÓN ─────────────────────────────────────────────────

  /**
   * Halo difuso exterior.
   * Se extiende 10px fuera del contenedor (top/left/right/bottom: -10)
   * y tiene una sombra grande para simular un halo de luz cian.
   * La opacity se anima en runtime (shadowOpacity interpolada).
   *
   * NOTA: Esta capa usa animación non-native (shadowOpacity), por eso
   * está separada del contenedor principal que usa native driver.
   */
  glowBackground: {
    position: 'absolute',
    top: -10,
    left: -10,
    right: -10,
    bottom: -10,
    backgroundColor: COLORS.neonCyan,
    borderRadius: 25,             // container borderRadius (20) + extensión (5)
    shadowColor: COLORS.neonCyan,
    shadowOffset: { width: 0, height: 0 },
    shadowRadius: 20,             // Difusión amplia para el halo exterior
  },

  /**
   * Borde neón luminoso.
   * Línea de 3px de ancho cian que rodea el contenedor.
   * Se extiende 2px fuera (top/left/right/bottom: -2) para superponerse
   * entre el glowBackground y el content.
   * La opacity se anima en runtime.
   */
  neonBorder: {
    position: 'absolute',
    top: -2,
    left: -2,
    right: -2,
    bottom: -2,
    borderWidth: 3,
    borderColor: COLORS.neonCyan,
    borderRadius: 22,             // container borderRadius (20) + extensión (2)
  },

  // ── CONTENIDO DE LA TARJETA ───────────────────────────────────────────────────

  /**
   * Capa de contenido real. zIndex: 1 para que quede encima de las capas decorativas.
   * Fondo sólido para que el glow no se vea a través del contenido.
   */
  content: {
    backgroundColor: COLORS.surfaceContainerHigh,
    borderRadius: 20,
    padding: 20,
    position: 'relative',
    zIndex: 1,
  },

  // ── TIPOGRAFÍA ───────────────────────────────────────────────────────────────

  /**
   * Etiqueta "A CONTINUACIÓN" en mayúsculas con tracking amplio.
   * Cian brillante con glow para coherencia con el tema neón del banner.
   */
  label: {
    fontSize: 11,
    color: COLORS.neonCyan,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    letterSpacing: 2,            // Espaciado de letras amplio para estilo cartel
    marginBottom: 10,
    textShadowColor: COLORS.neonCyan,
    textShadowRadius: 8,
  },

  // ── FILA DE INFORMACIÓN ───────────────────────────────────────────────────────

  /** Fila horizontal: icono de micrófono + bloque de texto (canción + usuario). */
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  /** Emoji de micrófono con glow rosa para distinguirlo del entorno cian. */
  micro: {
    fontSize: 32,
    textShadowColor: COLORS.neonPink,
    textShadowRadius: 10,
  },

  /** Contenedor del texto de canción y usuario (ocupa el espacio restante). */
  info: {
    flex: 1,
  },

  /** Nombre de la canción: negrita, blanco. numberOfLines={1} previene desborde. */
  trackName: {
    fontSize: FONTS.medium,
    color: COLORS.text,
    fontWeight: 'bold',
    textShadowColor: COLORS.text,
    textShadowRadius: 2,         // Sombra mínima para legibilidad sobre fondos oscuros
  },

  /** Nombre del próximo cantante en amarillo/lima neón para diferenciarlo de la canción. */
  userName: {
    fontSize: 13,
    color: COLORS.neonYellow,    // Lima brillante — destaca el nombre del usuario
    marginTop: 4,
    textShadowColor: COLORS.neonYellow,
    textShadowRadius: 6,
  },
})
