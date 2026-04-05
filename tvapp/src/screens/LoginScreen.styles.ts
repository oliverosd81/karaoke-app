/**
 * LoginScreen.styles.ts
 *
 * Estilos de la pantalla de login con Spotify (LoginScreen).
 * Layout centrado con el título de la app, subtítulo y botón de login.
 * El botón incluye una capa de glow decorativa animada y soporte de foco (D-pad).
 */

import { StyleSheet } from 'react-native'
import { COLORS, FONTS } from '../utils/constants'

export const styles = StyleSheet.create({

  // ── LAYOUT PRINCIPAL ────────────────────────────────────────────────────────

  /** Contenedor raíz: centra todos los elementos vertical y horizontalmente. */
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 24,
  },

  // ── TIPOGRAFÍA ───────────────────────────────────────────────────────────────

  /**
   * Título principal "🎤 Karaoke onFire".
   * La textShadowOpacity y textShadowRadius se animan en runtime.
   */
  title: {
    fontSize: FONTS.xxlarge,
    color: COLORS.text,
    fontWeight: 'bold',
    textShadowColor: COLORS.neonPink,
    textShadowRadius: 20, // Valor base (se sobreescribe con la interpolación animada)
  },

  /** Subtítulo estático con glow cian suave. */
  subtitle: {
    fontSize: FONTS.large,
    color: COLORS.textSecondary,
    textShadowColor: COLORS.neonCyan,
    textShadowRadius: 10,
  },

  // ── ESTADO DE CARGA ───────────────────────────────────────────────────────────

  /** Contenedor del spinner de carga y texto "Conectando...". */
  loadingContainer: {
    alignItems: 'center',
    gap: 16,
  },

  /** Texto de estado durante el intercambio de token. */
  loadingText: {
    color: COLORS.textSecondary,
    fontSize: FONTS.medium,
  },

  // ── BOTÓN DE LOGIN ────────────────────────────────────────────────────────────

  /**
   * Envoltorio del botón. Se anima con transform scale en LoginScreen.jsx.
   * El margen superior da espacio visual entre el subtítulo y el botón.
   */
  buttonWrapper: {
    marginTop: 16,
  },

  /**
   * Botón principal "Conectar con Spotify".
   * Fondo rosa neón, borde redondeado tipo pill.
   * position: 'relative' y overflow: 'visible' permiten que la capa
   * de glow (buttonGlow) desborde ligeramente el botón.
   */
  button: {
    backgroundColor: COLORS.neonPink,
    paddingHorizontal: 48,
    paddingVertical: 18,
    borderRadius: 50,
    borderWidth: 2,
    borderColor: COLORS.neonPink,
    position: 'relative',
    overflow: 'visible',
  },

  /**
   * Estado de foco del botón (cuando el D-pad del Fire TV lo selecciona).
   * Cambia el fondo y borde a cian para máxima visibilidad en Android TV.
   *
   * NOTA: shadow* solo funciona en iOS. En Android TV / Fire TV se usan
   * borderColor + backgroundColor + elevation para el efecto de foco.
   */
  buttonFocused: {
    backgroundColor: COLORS.neonCyan,
    borderColor: COLORS.neonCyan,
    elevation: 16,                 // Sombra en Android TV / Fire TV
    transform: [{ scale: 1.05 }], // Zoom para feedback visual claro
  },

  /**
   * Capa de glow decorativa detrás del botón.
   * Se posiciona 4px fuera del botón por todos lados y se anima con opacity
   * pulsante para crear el efecto de halo respirante.
   */
  buttonGlow: {
    position: 'absolute',
    top: -4,
    left: -4,
    right: -4,
    bottom: -4,
    borderRadius: 54,           // buttonRadius (50) + 4px de desbordamiento
    backgroundColor: COLORS.neonPink,
  },

  /** Texto del botón en blanco con sombra oscura para legibilidad sobre el fondo rosa. */
  buttonText: {
    color: COLORS.text,
    fontSize: FONTS.medium,
    fontWeight: 'bold',
    textShadowColor: COLORS.background, // Sombra oscura para contraste
    textShadowRadius: 2,
  },
})
