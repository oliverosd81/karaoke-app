/**
 * PlayerScreen.styles.ts
 *
 * Estilos de la pantalla de reproducción (PlayerScreen).
 * Layout de dos columnas:
 *  - Sidebar izquierdo (320px): portada, nombre, artista y barra de progreso.
 *  - Área derecha (flex: 1): letra sincronizada con highlight de línea activa.
 */

import { StyleSheet } from 'react-native'
import { COLORS, FONTS } from '../utils/constants'

export const styles = StyleSheet.create({

  // ── LAYOUT PRINCIPAL ────────────────────────────────────────────────────────

  /** Contenedor raíz: fila horizontal que divide sidebar y área de letras. */
  container: {
    flex: 1,
    flexDirection: 'row',
    position: 'relative', // Necesario para posicionar overlays absolutos
  },

  // ── ESTADO DE CARGA (sin canción) ────────────────────────────────────────────

  /** Contenedor centrado mientras no hay canción recibida del socket. */
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },

  /** Texto principal de espera, con glow rosa. */
  emptyText: {
    fontSize: FONTS.xlarge,
    color: COLORS.text,
    fontWeight: 'bold',
    textShadowColor: COLORS.neonPink,
    textShadowRadius: 20,
  },

  /** Subtexto de ayuda debajo del mensaje de espera. */
  emptySubtext: {
    fontSize: FONTS.medium,
    color: COLORS.textMuted,
  },

  // ── SIDEBAR IZQUIERDO ────────────────────────────────────────────────────────

  /**
   * Panel izquierdo de ancho fijo con la información de la canción.
   * Fondo semitransparente para mantener la separación visual del área de letras.
   * Borde derecho sutil en cian para delimitar las columnas.
   */
  sidebar: {
    width: 320,
    padding: 32,
    gap: 16,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(19, 19, 26, 0.85)', // surface con 85% de opacidad
    borderRightWidth: 1,
    borderRightColor: 'rgba(0, 251, 251, 0.2)', // cian muy sutil
  },

  // ── PORTADA DEL ÁLBUM ────────────────────────────────────────────────────────

  /**
   * Envoltorio de la portada. Proporciona la sombra animada rosa.
   * La shadowOpacity se anima en runtime (ver PlayerScreen.jsx → albumShadowOpacity).
   */
  albumContainer: {
    shadowColor: COLORS.neonPink,
    shadowOffset: { width: 0, height: 0 },
    shadowRadius: 30, // Radio amplio para efecto halo difuso
  },

  /** Imagen de la portada del álbum con borde rosa neón. */
  albumArt: {
    width: 220,
    height: 220,
    borderRadius: 16,
    borderWidth: 3,
    borderColor: COLORS.neonPink,
  },

  // ── METADATOS DE LA CANCIÓN ──────────────────────────────────────────────────

  /** Nombre de la canción: texto grande, centrado, con glow cian. */
  trackName: {
    fontSize: FONTS.large,
    color: COLORS.text,
    fontWeight: 'bold',
    textAlign: 'center',
    textShadowColor: COLORS.neonCyan,
    textShadowRadius: 10,
  },

  /** Nombre del artista: texto secundario, centrado. */
  artistName: {
    fontSize: FONTS.medium,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },

  // ── BARRA DE PROGRESO ────────────────────────────────────────────────────────

  /** Contenedor de barra + tiempos, a ancho completo del sidebar. */
  progressContainer: {
    width: '100%',
    gap: 8,
    marginTop: 8,
  },

  /** Pista de fondo de la barra de progreso (gris oscuro). */
  progressBar: {
    height: 6,
    backgroundColor: COLORS.surfaceContainerHigh,
    borderRadius: 3,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(0, 251, 251, 0.2)', // borde cian sutil
  },

  /** Relleno de progreso: ancho dinámico en % según el progreso de la canción. */
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.neonCyan,
    borderRadius: 3,
    shadowColor: COLORS.neonCyan,  // Halo cian sobre el relleno
    shadowOffset: { width: 0, height: 0 },
    shadowRadius: 6,
    shadowOpacity: 0.8,
  },

  /** Fila con tiempo actual (izquierda) y duración total (derecha). */
  timeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },

  /** Texto de tiempo (MM:SS). */
  timeText: {
    fontSize: 12,
    color: COLORS.textMuted,
  },

  // ── ÁREA DE LETRAS ───────────────────────────────────────────────────────────

  /**
   * Contenedor principal de la FlatList de letras.
   * Ocupa todo el espacio restante con padding generoso para lectura cómoda en TV.
   */
  lyricsContainer: {
    flex: 1,
    paddingVertical: 48,
    paddingHorizontal: 64,
    justifyContent: 'center',
  },

  // ── ESTILOS DE LÍNEAS DE LETRA ───────────────────────────────────────────────

  /**
   * Estilo base para todas las líneas de letra.
   * Texto pequeño, centrado, atenuado y semitransparente.
   * minHeight fija evita que la lista salte al cambiar el tamaño de la línea activa.
   */
  lyricLine: {
    fontSize: 28,
    color: COLORS.textMuted,
    textAlign: 'center',
    minHeight: 56,
    lineHeight: 40,
    marginBottom: 16,
    paddingHorizontal: 16,
    opacity: 0.5,
  },

  /**
   * Línea de letra actualmente activa.
   * Más grande, blanca y con glow cian para destacar la sílaba actual.
   */
  lyricActive: {
    fontSize: 44,
    color: COLORS.text,
    fontWeight: 'bold',
    minHeight: 72,
    lineHeight: 56,
    opacity: 1,
    textShadowColor: COLORS.neonCyan,
    textShadowRadius: 25,
    textShadowOffset: { width: 0, height: 0 },
  },

  /** Línea anterior a la activa: tamaño intermedio para transición suave. */
  lyricPrev: {
    fontSize: 32,
    color: COLORS.textSecondary,
    opacity: 0.7,
  },

  /** Línea siguiente a la activa: tamaño intermedio, anticipa la próxima frase. */
  lyricNext: {
    fontSize: 32,
    color: COLORS.textSecondary,
    opacity: 0.7,
  },

  // ── SIN LETRA ────────────────────────────────────────────────────────────────

  /** Contenedor centrado cuando LRCLIB no devuelve letra para la canción. */
  noLyrics: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  /** Mensaje de ausencia de letra. */
  noLyricsText: {
    fontSize: FONTS.large,
    color: COLORS.textMuted,
  },
})
