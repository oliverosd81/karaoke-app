/**
 * QueueItem.styles.ts
 *
 * Estilos del ítem de cola de canciones (QueueItem).
 * Define dos estados visuales: normal y enfocado (focused).
 * El estado focused se activa cuando el D-pad del mando Fire TV selecciona el ítem.
 */

import { StyleSheet } from 'react-native'
import { COLORS, FONTS } from '../utils/constants'

export const styles = StyleSheet.create({

  // ── ÍTEM BASE ────────────────────────────────────────────────────────────────

  /**
   * Fila estándar del ítem de cola.
   * Diseño horizontal: índice | portada | info | botón de reproducción.
   * Borde cian muy sutil (0.15 de opacidad) para delimitar el ítem del fondo.
   */
  queueItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surfaceContainerHigh,
    borderRadius: 16,
    padding: 12,
    marginBottom: 8,
    gap: 12,
    borderWidth: 1,
    borderColor: 'rgba(0, 251, 251, 0.15)', // Cian muy translúcido
  },

  /**
   * Estado de foco (D-pad seleccionado).
   * Mayor contraste: borde cian completo, fondo más claro y escala mayor.
   * El transform scale (1.03) da sensación de "elevación" del elemento seleccionado.
   *
   * NOTA: shadow* solo funciona en iOS. En Android TV / Fire TV se usa `elevation`
   * para generar la sombra elevada que da sensación de foco.
   */
  queueItemFocused: {
    backgroundColor: COLORS.surfaceContainerHighest,
    borderColor: COLORS.neonCyan,
    borderWidth: 3,
    elevation: 12,                 // Sombra en Android TV / Fire TV
    transform: [{ scale: 1.03 }], // Zoom más notorio para feedback de selección
  },

  // ── INDICADOR DE POSICIÓN ─────────────────────────────────────────────────────

  /**
   * Círculo con el número de posición (#1, #2…).
   * Fondo rosado muy translúcido con borde rosa neón.
   */
  queueIndexNeon: {
    width: 36,
    height: 36,
    borderRadius: 18,                           // Círculo perfecto
    backgroundColor: 'rgba(255, 124, 245, 0.15)', // Rosa muy translúcido
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.neonPink,
  },

  /**
   * Variante de foco del índice.
   * Cambia a cian sólido cuando el ítem está seleccionado para mayor visibilidad.
   */
  queueIndexNeonFocused: {
    backgroundColor: 'rgba(0, 251, 251, 0.35)', // Cian más opaco — más visible al enfocar
    borderColor: COLORS.neonCyan,
    borderWidth: 2,
  },

  /** Número de posición en rosa neón. */
  queueIndexText: {
    fontSize: FONTS.small,
    color: COLORS.neonPink,
    fontWeight: 'bold',
  },

  /** Variante de foco: el número cambia a cian. */
  queueIndexTextFocused: {
    color: COLORS.neonCyan,
  },

  // ── PORTADA DEL ÁLBUM ────────────────────────────────────────────────────────

  /**
   * Miniatura de la portada del álbum.
   * Tamaño reducido (56x56) para no dominar el ítem de lista.
   * Borde rosa semitransparente para conectar con la paleta del diseño.
   */
  albumArt: {
    width: 56,
    height: 56,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: 'rgba(255, 124, 245, 0.3)', // Rosa semitransparente
  },

  // ── INFORMACIÓN DE LA CANCIÓN ─────────────────────────────────────────────────

  /** Columna flexible: nombre de canción, artista y usuario. */
  queueInfo: {
    flex: 1,
    gap: 2,
  },

  /** Nombre de la canción: texto principal, blanco y negrita. */
  queueTrack: {
    fontSize: FONTS.medium,
    color: COLORS.text,
    fontWeight: 'bold',
  },

  /** Nombre del artista: texto secundario, gris claro. */
  queueArtist: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },

  /** Nombre del usuario que añadió la canción: cian neón para destacarlo. */
  queueUser: {
    fontSize: 12,
    color: COLORS.neonCyan,
  },

  // ── BOTÓN DE REPRODUCCIÓN (estado normal) ────────────────────────────────────

  /**
   * Círculo rosa con el icono ▶.
   * Visible siempre que el ítem no esté enfocado.
   * El glow rosa (shadowColor) añade presencia visual.
   */
  playButton: {
    width: 44,
    height: 44,
    borderRadius: 22,                    // Círculo perfecto
    backgroundColor: COLORS.neonPink,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.neonPink,
    shadowOffset: { width: 0, height: 0 },
    shadowRadius: 10,
    shadowOpacity: 0.5,
  },

  /** Icono ▶ blanco dentro del botón de reproducción normal. */
  playButtonText: {
    color: COLORS.text,
    fontSize: 18,
  },

  // ── HINT DE ACCIÓN (estado focused) ──────────────────────────────────────────

  /**
   * Badge "▶ OK" que reemplaza al botón normal cuando el ítem está enfocado.
   * Informa al usuario que puede pulsar OK en el mando para reproducir.
   * Fondo cian neón brillante para máxima visibilidad.
   */
  playHint: {
    backgroundColor: COLORS.neonCyan,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    shadowColor: COLORS.neonCyan,
    shadowOffset: { width: 0, height: 0 },
    shadowRadius: 8,
    shadowOpacity: 0.6,
  },

  /** Texto "▶ OK" en negro (fondo del app) para contraste máximo sobre el cian. */
  playHintText: {
    color: COLORS.background, // Texto oscuro sobre fondo cian brillante
    fontSize: FONTS.small,
    fontWeight: 'bold',
  },
})
