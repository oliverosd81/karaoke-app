/**
 * NeonBackground.styles.ts
 *
 * Estilos del componente de fondo decorativo (NeonBackground).
 * Define el fondo oscuro base y los dos halos circulares en las esquinas.
 */

import { StyleSheet } from 'react-native'
import { COLORS } from '../utils/constants'

export const styles = StyleSheet.create({

  // ── CONTENEDOR RAÍZ ──────────────────────────────────────────────────────────

  /**
   * Fondo base de la pantalla.
   * position: 'relative' permite que los halos absolutos se posicionen
   * respecto a este contenedor.
   */
  container: {
    flex: 1,
    backgroundColor: COLORS.background, // Negro azulado muy oscuro (#0e0e14)
    position: 'relative',
  },

  // ── HALOS DECORATIVOS DE ESQUINA ─────────────────────────────────────────────

  /**
   * Halo circular en la esquina superior derecha (rosa neón).
   * 500x500px con borderRadius 250 = círculo perfecto.
   * Se posiciona parcialmente fuera del área visible (-180px arriba, -120px derecha)
   * para crear un gradiente de esquina que no invade demasiado el contenido.
   * Opacidad 0.07 = muy sutil, apenas perceptible pero aporta profundidad visual.
   */
  cornerTopRight: {
    position: 'absolute',
    width: 500,
    height: 500,
    borderRadius: 250,           // Círculo perfecto (mitad de 500)
    backgroundColor: COLORS.neonPink,
    opacity: 0.07,               // Muy translúcido — efecto ambiental
    top: -180,                   // Desborda 180px hacia arriba
    right: -120,                 // Desborda 120px hacia la derecha
  },

  /**
   * Halo circular en la esquina inferior izquierda (cian neón).
   * Mismas dimensiones que el halo superior para simetría visual.
   * Complementa el rosa del halo superior con el cian de la paleta neón.
   */
  cornerBottomLeft: {
    position: 'absolute',
    width: 500,
    height: 500,
    borderRadius: 250,           // Círculo perfecto
    backgroundColor: COLORS.neonCyan,
    opacity: 0.07,               // Misma opacidad que cornerTopRight para equilibrio
    bottom: -180,                // Desborda 180px hacia abajo
    left: -120,                  // Desborda 120px hacia la izquierda
  },

  // ── ÁREA DE CONTENIDO ────────────────────────────────────────────────────────

  /**
   * Contenedor del contenido renderizado sobre el fondo.
   * flex: 1 asegura que ocupa todo el espacio disponible dentro del container.
   * Al estar después de los halos en el árbol de componentes, se renderiza encima.
   */
  content: {
    flex: 1,
  },
})
