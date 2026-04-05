/**
 * CountdownOverlay.styles.ts
 *
 * Estilos del overlay de cuenta atrás (CountdownOverlay).
 * El número se centra perfectamente en la pantalla sobre todos los demás elementos.
 */

import { StyleSheet } from 'react-native'
import { COLORS } from '../utils/constants'

export const styles = StyleSheet.create({

  // ── CONTENEDOR OVERLAY ───────────────────────────────────────────────────────

  /**
   * Capa que cubre toda la pantalla y centra el número del countdown.
   * zIndex: 998 — debajo del overlay de aplausos (999) pero por encima del resto.
   * No tiene backgroundColor para no oscurecer la pantalla durante el countdown.
   */
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 998,
  },

  // ── NÚMERO DEL COUNTDOWN ─────────────────────────────────────────────────────

  /**
   * El número grande del countdown (3, 2, 1).
   * 200px de tamaño para ser visible desde cualquier distancia en el sofá.
   * Glow rosa neón con radio amplio (40px) para el efecto de impacto visual.
   * La scale y opacity se animan en runtime (ver CountdownOverlay.jsx).
   */
  number: {
    fontSize: 200,
    fontWeight: 'bold',
    color: COLORS.text,
    textShadowColor: COLORS.neonPink,
    textShadowRadius: 40, // Radio amplio para halo neón dramático
  },
})
