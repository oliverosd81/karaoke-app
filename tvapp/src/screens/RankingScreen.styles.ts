/**
 * RankingScreen.styles.ts
 *
 * Estilos de la pantalla de ranking (RankingScreen).
 * Lista vertical de cantantes con estadísticas por canción y puntuación final.
 * El podio (top 3) tiene un tratamiento visual especial con borde y fondo rosado.
 */

import { StyleSheet } from 'react-native'
import { COLORS, FONTS } from '../utils/constants'

export const styles = StyleSheet.create({

  // ── LAYOUT PRINCIPAL ────────────────────────────────────────────────────────

  /** Contenedor raíz con padding generoso para pantalla de TV. */
  container: {
    flex: 1,
    paddingHorizontal: 80,
    paddingVertical: 40,
    gap: 24,
  },

  // ── TIPOGRAFÍA DE TÍTULO ─────────────────────────────────────────────────────

  /**
   * Título "🏆 Ranking de la noche".
   * Centrado, con glow amarillo/lima para evocar el color dorado del trofeo.
   * La opacity se anima en runtime (ver RankingScreen.jsx → titleOpacity).
   */
  title: {
    fontSize: FONTS.xxlarge,
    color: COLORS.text,
    fontWeight: 'bold',
    textAlign: 'center',
    textShadowColor: COLORS.neonYellow, // Lima brillante — evoca el oro del trofeo
    textShadowRadius: 20,
  },

  // ── LISTA DE ÍTEMS ───────────────────────────────────────────────────────────

  /** ContentContainerStyle de la FlatList: espaciado entre ítems y padding inferior. */
  list: {
    gap: 12,
    paddingBottom: 20,
  },

  // ── ÍTEM DE RANKING ──────────────────────────────────────────────────────────

  /**
   * Fila estándar de ranking.
   * Diseño horizontal: medalla | info cantante | estadísticas.
   */
  rankingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surfaceContainer,
    borderRadius: 16,
    padding: 20,
    gap: 16,
    borderWidth: 1,
    borderColor: COLORS.outlineVariant, // Borde sutil para ítems normales
  },

  /**
   * Variante visual para el podio (posiciones 1, 2 y 3).
   * Borde y fondo con tinte rosado para destacarlos del resto.
   */
  rankingItemTop: {
    borderColor: 'rgba(255, 124, 245, 0.35)', // Borde rosa semitransparente
    backgroundColor: 'rgba(255, 124, 245, 0.06)', // Fondo rosa muy sutil
  },

  // ── MEDALLA ──────────────────────────────────────────────────────────────────

  /**
   * Emoji de medalla (🥇🥈🥉) o número de posición (#4, #5…).
   * Ancho fijo para alinear el contenido de todas las filas.
   */
  medal: {
    fontSize: 40,
    width: 56,
    textAlign: 'center',
  },

  // ── INFORMACIÓN DEL CANTANTE ─────────────────────────────────────────────────

  /** Columna central flexible: nombre, conteo de canciones y detalle. */
  singerInfo: {
    flex: 1,
    gap: 4,
  },

  /** Nombre del cantante en texto grande y negrita. */
  singerName: {
    fontSize: FONTS.large,
    color: COLORS.text,
    fontWeight: 'bold',
  },

  /** Texto secundario con el número de canciones cantadas. */
  songCount: {
    fontSize: FONTS.small,
    color: COLORS.textMuted,
  },

  /** Línea de detalle por canción: nombre, media de estrellas y aplausos. */
  songDetail: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },

  // ── ESTADÍSTICAS RESUMIDAS ───────────────────────────────────────────────────

  /** Contenedor horizontal de las 3 cajas de estadísticas. */
  statsContainer: {
    flexDirection: 'row',
    gap: 12,
  },

  /**
   * Caja individual de estadística (media estrellas / total aplausos / puntos).
   * Fondo semitransparente con bordes redondeados.
   */
  statBox: {
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    padding: 12,
    minWidth: 70,
  },

  /** Valor numérico de la estadística (grande y negrita). */
  statValue: {
    fontSize: FONTS.large,
    color: COLORS.text,
    fontWeight: 'bold',
  },

  /** Etiqueta descriptiva debajo del valor (pequeña y atenuada). */
  statLabel: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 2,
  },

  /**
   * Variante de statBox para la puntuación total.
   * Fondo y borde verde lima para destacar la puntuación final.
   */
  scoreBox: {
    backgroundColor: 'rgba(105, 253, 93, 0.1)', // Verde lima muy translúcido
    borderWidth: 1,
    borderColor: 'rgba(105, 253, 93, 0.3)',      // Borde verde lima sutil
  },

  /** Valor de puntuación final en verde lima (neonYellow). */
  scoreValue: {
    fontSize: FONTS.large,
    color: COLORS.neonYellow, // Lima brillante para la puntuación
    fontWeight: 'bold',
  },

  // ── ESTADO VACÍO ─────────────────────────────────────────────────────────────

  /** Contenedor centrado cuando no hay cantantes en el ranking aún. */
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  /** Mensaje de estado vacío. */
  emptyText: {
    fontSize: FONTS.large,
    color: COLORS.textMuted,
  },

  // ── BOTONES DE ACCIÓN ────────────────────────────────────────────────────────

  /** Fila horizontal con los botones "Volver" y "Salir de la app". */
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 20,
    marginTop: 12,
  },

  /** Botón base navegable con D-pad. */
  actionButton: {
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: COLORS.outlineVariant,
    backgroundColor: COLORS.surfaceContainerHigh,
    minWidth: 280,
    alignItems: 'center',
  },

  /** Estilo del botón "Volver" cuando recibe foco con el D-pad. */
  actionButtonFocused: {
    borderColor: COLORS.neonPink,
    backgroundColor: 'rgba(255, 124, 245, 0.18)',
    transform: [{ scale: 1.04 }],
  },

  /** Texto de los botones. */
  actionButtonText: {
    color: COLORS.text,
    fontSize: FONTS.medium,
    fontWeight: 'bold',
  },

  /** Variante de fondo/borde rojo para el botón "Salir de la app". */
  exitButton: {
    borderColor: 'rgba(255, 110, 132, 0.5)',
    backgroundColor: 'rgba(255, 110, 132, 0.08)',
  },

  /** Estado focused del botón salir: rojo más intenso. */
  exitButtonFocused: {
    borderColor: COLORS.error,
    backgroundColor: 'rgba(255, 110, 132, 0.22)',
    transform: [{ scale: 1.04 }],
  },

  /** Texto del botón salir con tinte rojo. */
  exitButtonText: {
    color: COLORS.error,
  },

  // ── INSTRUCCIÓN DE CIERRE ────────────────────────────────────────────────────

  /** Texto de ayuda secundario debajo de los botones de acción. */
  closeHint: {
    fontSize: FONTS.small,
    color: COLORS.textMuted,
    textAlign: 'center',
    marginTop: 4,
  },
})
