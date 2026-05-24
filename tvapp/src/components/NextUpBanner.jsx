/**
 * NextUpBanner.jsx
 *
 * Banner informativo "A continuación" que se muestra en la parte inferior
 * izquierda de la pantalla cuando queda aproximadamente 1 minuto para que
 * termine la canción actual.
 *
 * El banner indica quién cantará la siguiente canción y cuál es la pista,
 * dando tiempo al próximo cantante para prepararse.
 *
 * Comportamiento:
 *  - Aparece al recibir el evento `show_next_up` { name, track }:
 *    desliza hacia arriba desde 100px abajo + fade-in simultáneo.
 *  - Desaparece al recibir el evento `track_update` (nueva canción iniciada):
 *    desliza hacia abajo + fade-out, luego limpia el estado.
 *  - Siempre visible con glow pulsante en cian mientras está activo.
 *
 * Animaciones:
 *  - slideY: Animated.spring (useNativeDriver: true) — transform translateY
 *  - opacity: Animated.timing (useNativeDriver: true) — opacity
 *  - glowPulse: Animated.loop (useNativeDriver: false) — shadowOpacity
 *  - borderGlow: Animated.loop (useNativeDriver: false) — opacity del borde
 *
 * NOTA: No se pueden mezclar useNativeDriver: true y false en la misma
 * Animated.View. Por eso el glow se aplica a capas separadas (glowBackground
 * y neonBorder) mientras el slide y opacity se aplican al contenedor principal.
 */

import React, { useState, useEffect, useRef } from 'react'
import { View, Text, Animated } from 'react-native'
import { getSocket } from '../services/socket'
import { styles } from './NextUpBanner.styles'

// ── COMPONENTE PRINCIPAL ──────────────────────────────────────────────────────

/**
 * NextUpBanner
 *
 * No recibe props. Se autogestiona via Socket.io.
 * Renderiza null cuando no hay próximo cantante anunciado.
 */
export default function NextUpBanner() {
  // ── ESTADO ──────────────────────────────────────────────────────────────────

  /**
   * Datos del próximo turno: { name: string, track: TrackObject }.
   * null cuando el banner no está activo.
   */
  const [nextItem, setNextItem] = useState(null)

  // ── VALORES ANIMADOS ─────────────────────────────────────────────────────────

  /**
   * Posición vertical del banner: 100 (fuera de pantalla abajo) → 0 (posición natural).
   * useNativeDriver: true (transform translateY).
   */
  const slideY = useRef(new Animated.Value(100)).current

  /**
   * Opacidad del banner: 0 → 1 (aparece) o 1 → 0 (desaparece).
   * useNativeDriver: true (opacity).
   */
  const opacity = useRef(new Animated.Value(0)).current

  /**
   * Pulso del glow de fondo: 0 → 1 en ciclo.
   * useNativeDriver: false (shadowOpacity — no soportado por native driver).
   */
  const glowPulse = useRef(new Animated.Value(0)).current

  /**
   * Pulso del borde neón: 0 → 1 en ciclo.
   * useNativeDriver: false (opacity de la capa de borde — se anima separada).
   */
  const borderGlow = useRef(new Animated.Value(0)).current

  // ── ANIMACIONES DE GLOW (loops) ───────────────────────────────────────────────

  /**
   * Inicia los loops de glow al montar. Corren siempre, estén o no visibles,
   * para que cuando aparezca el banner ya estén sincronizados.
   *
   * - glowAnimation: ciclo de 1.2s → shadowOpacity del fondo cian
   * - borderAnimation: ciclo de 1.6s → opacity del borde neón
   *
   * Ambas usan useNativeDriver: false (animando propiedades de color/sombra).
   */
  useEffect(() => {
    const glowAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(glowPulse, {
          toValue: 1,
          duration: 600,
          useNativeDriver: false,
        }),
        Animated.timing(glowPulse, {
          toValue: 0,
          duration: 600,
          useNativeDriver: false,
        }),
      ])
    )

    const borderAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(borderGlow, {
          toValue: 1,
          duration: 800,
          useNativeDriver: false,
        }),
        Animated.timing(borderGlow, {
          toValue: 0,
          duration: 800,
          useNativeDriver: false,
        }),
      ])
    )

    glowAnimation.start()
    borderAnimation.start()

    return () => {
      glowAnimation.stop()
      borderAnimation.stop()
    }
  }, [])

  // ── SUSCRIPCIÓN AL SOCKET ─────────────────────────────────────────────────────

  /**
   * Suscribe a dos eventos del socket:
   *
   * `show_next_up` { name, track }: El backend lo emite ~60s antes del final de canción.
   *   → Actualiza el estado con el próximo turno.
   *   → Anima la entrada: slide desde abajo (spring) + fade-in.
   *
   * `track_update`: Nueva canción iniciada. El banner debe desaparecer.
   *   → Anima la salida: slide hacia abajo + fade-out.
   *   → Limpia el estado al finalizar la animación.
   */
  useEffect(() => {
    const socket = getSocket()
    if (!socket) return

    // Handlers nombrados: imprescindible para que socket.off elimine solo
    // estos listeners. Pasar socket.off sin handler borraría también el
    // listener de track_update de PlayerScreen y App.tsx.
    const onShowNextUp = ({ name, track }) => {
      setNextItem({ name, track })

      // Animación de entrada: slide desde abajo + fade-in simultáneos
      Animated.parallel([
        Animated.spring(slideY, {
          toValue: 0,         // Posición natural (alineado con bottom: 32 del estilo)
          friction: 8,        // Fricción media para un rebote suave
          tension: 60,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start()
    }

    const onTrackUpdate = () => {
      // Animación de salida: deslizar hacia abajo y desvanecer
      Animated.parallel([
        Animated.timing(slideY, {
          toValue: 100,   // Volver a la posición inicial fuera de pantalla
          duration: 400,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0,
          duration: 400,
          useNativeDriver: true,
        }),
      ]).start(() => setNextItem(null)) // Limpiar estado al terminar la animación
    }

    socket.on('show_next_up', onShowNextUp)
    socket.on('track_update', onTrackUpdate)

    return () => {
      socket.off('show_next_up', onShowNextUp)
      socket.off('track_update', onTrackUpdate)
    }
  }, [])

  // ── RENDER CONDICIONAL ────────────────────────────────────────────────────────

  /** No renderizar nada si no hay próximo cantante anunciado. */
  if (!nextItem) return null

  // ── INTERPOLACIONES ANIMADAS ──────────────────────────────────────────────────

  /**
   * Interpola glowPulse (0-1) a shadowOpacity del fondo cian (0.4-0.9).
   * Crea el efecto de respiración del halo exterior.
   */
  const shadowOpacity = glowPulse.interpolate({
    inputRange: [0, 1],
    outputRange: [0.4, 0.9],
  })

  /**
   * Interpola borderGlow (0-1) a opacity del borde neón (0.5-1).
   * Sincronizado con glowPulse pero con duración diferente para un efecto asincrónico.
   */
  const borderOpacity = borderGlow.interpolate({
    inputRange: [0, 1],
    outputRange: [0.5, 1],
  })

  // ── RENDER ────────────────────────────────────────────────────────────────────

  return (
    /* Contenedor principal: slide + opacity animados (native driver) */
    <Animated.View
      style={[
        styles.container,
        {
          transform: [{ translateY: slideY }],
          opacity,
        },
      ]}
    >
      {/* Capa de glow de fondo (shadowOpacity animada — non-native driver) */}
      <Animated.View
        style={[
          styles.glowBackground,
          { opacity: shadowOpacity },
        ]}
      />

      {/* Borde neón animado (opacity animada — non-native driver) */}
      <Animated.View
        style={[
          styles.neonBorder,
          { opacity: borderOpacity },
        ]}
      />

      {/* Contenido visible: etiqueta + fila con micrófono, canción y usuario */}
      <View style={styles.content}>
        <Text style={styles.label}>A continuación</Text>
        <View style={styles.infoRow}>
          <Text style={styles.micro}>🎤</Text>
          <View style={styles.info}>
            <Text style={styles.trackName} numberOfLines={1}>
              {nextItem.track.name}
            </Text>
            <Text style={styles.userName}>👤 {nextItem.name}</Text>
          </View>
        </View>
      </View>
    </Animated.View>
  )
}
