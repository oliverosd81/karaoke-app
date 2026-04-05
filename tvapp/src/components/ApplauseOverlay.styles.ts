/**
 * ApplauseOverlay.styles.ts
 *
 * Estilos del overlay de aplausos (ApplauseOverlay).
 * Todos los elementos se posicionan en absolute sobre la pantalla completa.
 * El contenedor tiene zIndex alto para superponerse a otros overlays de UI.
 */

import { StyleSheet, Dimensions } from 'react-native'

/** Ancho de pantalla usado para posicionar los emojis de celebración. */
const { width: SCREEN_WIDTH } = Dimensions.get('window')

export const styles = StyleSheet.create({

  // ── CONTENEDOR OVERLAY ───────────────────────────────────────────────────────

  /**
   * Capa transparente que cubre toda la pantalla.
   * zIndex: 999 asegura que se renderiza por encima de casi todos los demás elementos.
   * El layout en absolute con top/left/right/bottom = 0 lo extiende a pantalla completa.
   */
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 999,
  },

  // ── EMOJI DE APLAUSO (👏) ─────────────────────────────────────────────────────

  /**
   * Posición base del emoji 👏 flotante.
   * bottom: 60 lo ancla cerca de la parte inferior para comenzar el ascenso
   * desde una posición visible (no justo en el borde).
   * La posición horizontal (left) se asigna dinámicamente desde el componente.
   */
  emoji: {
    position: 'absolute',
    bottom: 60,
  },

  /** Tamaño del emoji 👏 (56px para ser visible en una TV de 1080p). */
  emojiText: {
    fontSize: 56,
  },

  // ── EMOJI DE CELEBRACIÓN (🎉🎊🥳…) ─────────────────────────────────────────

  /**
   * Posición base de los emojis grandes de celebración.
   * Se muestran en la zona superior de la pantalla (SCREEN_WIDTH * 0.15 ≈ ~170px
   * desde arriba en una pantalla de 1920px de ancho).
   * Nota: se usa SCREEN_WIDTH (no SCREEN_HEIGHT) porque Dimensions.get devuelve
   * el valor que se importa; en landscape en TV el ancho es la dimensión mayor.
   * La posición horizontal (left) se asigna desde POSITIONS en el componente.
   */
  celebrationEmoji: {
    position: 'absolute',
    top: SCREEN_WIDTH * 0.15,
  },

  /** Tamaño grande para los emojis de celebración (140px — muy visibles en TV). */
  celebrationText: {
    fontSize: 140,
  },

  // ── SPARKLE (partícula de color) ─────────────────────────────────────────────

  /**
   * Círculo pequeño de color que asciende y gira.
   * La posición (left, top), color de fondo y transforms se asignan dinámicamente.
   * 12x12px con borderRadius 6 produce un círculo perfecto.
   */
  sparkle: {
    position: 'absolute',
    width: 12,
    height: 12,
    borderRadius: 6,  // Círculo (la mitad del width/height)
  },
})
