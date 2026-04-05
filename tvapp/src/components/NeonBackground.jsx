/**
 * NeonBackground.jsx
 *
 * Componente de fondo decorativo reutilizable para todas las pantallas.
 * Proporciona:
 *  - Fondo oscuro base (COLORS.background)
 *  - Dos halos circulares decorativos en las esquinas:
 *    · Superior derecha: rosa neón (neonPink) — evoca la energía del karaoke
 *    · Inferior izquierda: cian neón (neonCyan) — complementario al rosa
 *
 * Los halos son círculos muy grandes (500x500) posicionados parcialmente
 * fuera del área visible para crear un efecto de gradiente de esquina sutil.
 * Opacidad baja (0.07) para que no compitan con el contenido.
 *
 * IMPORTANTE: Este componente NO usa animaciones (useNativeDriver no aplica aquí).
 * Los halos son estáticos para mantener el rendimiento en Fire TV.
 * (Las versiones anteriores tenían animaciones de partículas que se eliminaron
 * para evitar conflictos de useNativeDriver en la misma pantalla.)
 *
 * @param {React.ReactNode} children - Contenido que se renderiza sobre el fondo
 */

import React from 'react'
import { View } from 'react-native'
import { styles } from './NeonBackground.styles'

// ── COMPONENTE PRINCIPAL ──────────────────────────────────────────────────────

/**
 * NeonBackground
 *
 * Wrapper de fondo decorativo. Envuelve el contenido de cada pantalla para
 * proporcionar el fondo oscuro con halos neón en las esquinas.
 *
 * Uso:
 * ```jsx
 * <NeonBackground>
 *   <MiContenido />
 * </NeonBackground>
 * ```
 *
 * @param {object} props
 * @param {React.ReactNode} props.children - Contenido de la pantalla
 */
export default function NeonBackground({ children }) {
  return (
    <View style={styles.container}>
      {/* Halo decorativo en la esquina superior derecha (rosa neón) */}
      <View style={styles.cornerTopRight} />

      {/* Halo decorativo en la esquina inferior izquierda (cian neón) */}
      <View style={styles.cornerBottomLeft} />

      {/* Área de contenido: flex: 1 para ocupar todo el espacio disponible */}
      <View style={styles.content}>
        {children}
      </View>
    </View>
  )
}
