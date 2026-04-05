/**
 * SongResultOverlay.styles.ts
 *
 * Estilos del overlay de resultado de canción (SongResultOverlay).
 * Estructura visual: fondo semitransparente + tarjeta centrada con los resultados.
 */

import { StyleSheet } from 'react-native'
import { COLORS, FONTS } from '../utils/constants'

export const styles = StyleSheet.create({

  // ── OVERLAY BASE ─────────────────────────────────────────────────────────────

  /**
   * Capa que cubre toda la pantalla.
   * Fondo semitransparente negro (0.75 de opacidad) para oscurecer la UI subyacente
   * y hacer que la tarjeta de resultado destaque visualmente.
   * zIndex: 500 — encima de la UI normal pero debajo de overlays críticos (aplausos: 999).
   * alignItems + justifyContent center: la tarjeta queda perfectamente centrada.
   */
  overlay: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.75)', // Negro semitransparente
    zIndex: 500,
  },

  // ── TARJETA DE RESULTADO ──────────────────────────────────────────────────────

  /**
   * Tarjeta principal de contenido.
   * Diseño vertical centrado con todos los datos de la canción finalizada.
   * Borde rosa sutil para integrarla con la paleta neón sin ser agresiva.
   * minWidth: 400 garantiza legibilidad en cualquier configuración de pantalla TV.
   * La scale y opacity se animan en runtime (ver SongResultOverlay.jsx).
   */
  card: {
    backgroundColor: COLORS.surfaceContainerHigh,
    borderRadius: 24,
    padding: 48,
    alignItems: 'center',
    gap: 12,
    minWidth: 400,
    borderWidth: 1,
    borderColor: 'rgba(255, 124, 245, 0.3)', // Borde rosa semitransparente
  },

  // ── TIPOGRAFÍA DE LA TARJETA ─────────────────────────────────────────────────

  /**
   * Etiqueta "CANCIÓN FINALIZADA" en la parte superior.
   * Mayúsculas con tracking amplio para estilo de cabecera de tarjeta.
   */
  finishedLabel: {
    fontSize: FONTS.small,
    color: COLORS.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 2,
  },

  /** Nombre del cantante en grande con glow rosa neón — protagonista del resultado. */
  singerName: {
    fontSize: FONTS.xlarge,
    color: COLORS.text,
    fontWeight: 'bold',
    textShadowColor: COLORS.neonPink,
    textShadowRadius: 15,
  },

  /** Nombre de la canción: tamaño grande, color secundario (menos protagonismo que el cantante). */
  trackName: {
    fontSize: FONTS.large,
    color: COLORS.textSecondary,
    fontWeight: 'bold',
  },

  /** Nombre del artista: texto pequeño atenuado, información de contexto. */
  artistName: {
    fontSize: FONTS.medium,
    color: COLORS.textMuted,
  },

  // ── SEPARADOR ────────────────────────────────────────────────────────────────

  /** Línea horizontal de separación entre la info de canción y las métricas. */
  divider: {
    width: '80%',
    height: 1,
    backgroundColor: COLORS.outlineVariant,
    marginVertical: 8,
  },

  // ── SECCIÓN DE ESTRELLAS ─────────────────────────────────────────────────────

  /** Fila horizontal de las 5 estrellas. */
  starsRow: {
    flexDirection: 'row',
    gap: 8,
  },

  /** Estilo base para cada estrella (★). El color se sobreescribe con estilos inline. */
  star: {
    fontSize: 40,
  },

  /** Media de estrellas como número decimal (ej: "4.2 / 5.0") en dorado. */
  avgStars: {
    fontSize: FONTS.xlarge,
    color: '#FFD700', // Dorado — coherente con el color de las estrellas activas
    fontWeight: 'bold',
  },

  /** Número de votos recibidos (pequeño, atenuado). */
  voteCount: {
    fontSize: FONTS.small,
    color: COLORS.textMuted,
  },

  /** Mensaje cuando no hubo votos durante la canción. */
  noVotes: {
    fontSize: FONTS.medium,
    color: COLORS.textMuted,
  },

  // ── SECCIÓN DE APLAUSOS ───────────────────────────────────────────────────────

  /** Fila horizontal: emoji de aplauso + contador de aplausos. */
  applauseRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 8,
  },

  /** Emoji de aplauso (👏) de tamaño moderado. */
  applauseIcon: {
    fontSize: 28,
  },

  /** Número total de aplausos recibidos durante la canción. */
  applauseCount: {
    fontSize: FONTS.medium,
    color: COLORS.textSecondary,
    fontWeight: 'bold',
  },
})
