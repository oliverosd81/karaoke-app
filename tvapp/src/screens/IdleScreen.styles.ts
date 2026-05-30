/**
 * IdleScreen.styles.ts
 *
 * Estilos de la pantalla de espera (IdleScreen).
 * Layout de dos columnas: izquierda con el título y la cola de canciones,
 * derecha con el código QR para unirse desde el móvil.
 */

import { StyleSheet } from 'react-native'
import { COLORS, FONTS } from '../utils/constants'

export const styles = StyleSheet.create({

  // ── LAYOUT PRINCIPAL ────────────────────────────────────────────────────────

  /** Contenedor raíz: fila horizontal que divide la pantalla en dos columnas. */
  container: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 60,
    paddingVertical: 40,
    position: 'relative', // Necesario para que los overlays absolutos se posicionen correctamente
  },

  /** Columna izquierda: ocupa el espacio restante con un margen derecho de separación. */
  left: {
    flex: 1,
    marginRight: 40,
    gap: 20,
  },

  /** Columna derecha: centrada verticalmente, ancho ajustado al QR. */
  right: {
    alignItems: 'center',
    gap: 12,
  },

  // ── TIPOGRAFÍA PRINCIPAL ─────────────────────────────────────────────────────

  /**
   * Título principal "🎤 Karaoke onFire".
   * La textShadowOpacity se anima en runtime (ver IdleScreen.jsx → titleShadowOpacity).
   */
  title: {
    fontSize: FONTS.xxlarge,
    color: COLORS.text,
    fontWeight: 'bold',
    textShadowColor: COLORS.neonPink,  // Color del glow — rosa eléctrico
    textShadowRadius: 25,              // Radio del efecto neón del título
  },

  /** Subtítulo de estado de dispositivos Spotify. Brilla en cian. */
  subtitle: {
    fontSize: FONTS.medium,
    color: COLORS.neonCyan,
    textShadowColor: COLORS.neonCyan,
    textShadowRadius: 8,
  },

  // ── COLA DE CANCIONES ────────────────────────────────────────────────────────

  /**
   * Contenedor de la lista de canciones.
   * maxHeight evita que la lista empuje el QR fuera del área visible.
   * maxWidth limita el ancho para que los ítems no queden excesivamente anchos
   * en pantallas TV de 1080p/4K donde la columna izquierda podría superar 1000px.
   */
  queueContainer: {
    gap: 12,
    maxHeight: 400,
    maxWidth: 620,
  },

  /** Título de la sección "Cola de canciones" con glow cian. */
  queueTitle: {
    fontSize: FONTS.large,
    color: COLORS.text,
    fontWeight: 'bold',
    textShadowColor: COLORS.neonCyan,
    textShadowRadius: 10,
  },

  // ── ESTADO VACÍO ─────────────────────────────────────────────────────────────

  /** Contenedor del mensaje vacío, con padding vertical para centrarlo visualmente. */
  emptyContainer: {
    paddingVertical: 40,
  },

  /** Mensaje que aparece cuando no hay canciones en la cola. */
  emptyQueue: {
    fontSize: FONTS.medium,
    color: COLORS.textMuted,
    textAlign: 'center',
  },

  // ── CONTENEDOR DEL QR ────────────────────────────────────────────────────────

  /**
   * Tarjeta que envuelve el código QR.
   * El borderColor y shadowOpacity se animan en runtime (ver IdleScreen.jsx → qrBorderOpacity).
   */
  qrContainer: {
    alignItems: 'center',
    gap: 12,
    padding: 24,
    backgroundColor: COLORS.surfaceContainerHigh,
    borderRadius: 20,
    borderWidth: 2,
    shadowColor: COLORS.neonCyan,   // Color del halo exterior cian
    shadowOffset: { width: 0, height: 0 },
    shadowRadius: 20,               // Difusión del glow del borde
  },

  /** URL de la web móvil mostrada debajo del QR como texto de referencia. */
  qrLabel: {
    fontSize: 12,
    color: COLORS.textMuted,
  },

  /** Texto de ayuda "Escanea para unirte" debajo del contenedor del QR. */
  qrHint: {
    fontSize: FONTS.small,
    color: COLORS.neonCyan,
    fontWeight: 'bold',
    textShadowColor: COLORS.neonCyan,
    textShadowRadius: 8,
  },

  /** Etiqueta discreta con la versión de la app, anclada en la esquina inferior derecha. */
  versionLabel: {
    position: 'absolute',
    bottom: 12,
    right: 16,
    fontSize: FONTS.small,
    color: COLORS.textMuted,
  },
})
