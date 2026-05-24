/**
 * CountdownOverlay.jsx
 *
 * Overlay de cuenta atrás (3, 2, 1) que se muestra antes de que empiece
 * cada canción. Se activa al recibir el evento Socket.io `countdown`.
 *
 * Comportamiento:
 *  - El backend emite `countdown` tres veces consecutivas con count = 3, 2 y 1
 *    (una por segundo).
 *  - Cada número aparece con un spring de escala (0 → 1) y desaparece con
 *    fade-out después de 500ms de pausa.
 *  - Si llega un nuevo número mientras el anterior aún anima, la animación
 *    previa se detiene y se reinicia desde cero para evitar glitches visuales.
 *
 * Animaciones:
 *  - scale: spring (useNativeDriver: true) — transform
 *  - opacity: timing con delay (useNativeDriver: true) — opacity
 *
 * El overlay tiene zIndex: 998, por debajo del overlay de aplausos (999)
 * pero por encima del resto de la UI.
 * pointerEvents="none": no bloquea ninguna interacción.
 */

import React, { useState, useEffect, useRef } from 'react'
import { View, Animated } from 'react-native'
import { getSocket } from '../services/socket'
import { styles } from './CountdownOverlay.styles'

// ── COMPONENTE PRINCIPAL ──────────────────────────────────────────────────────

/**
 * CountdownOverlay
 *
 * Renderiza el número actual del countdown centrado en pantalla.
 * No renderiza nada si currentCount es null o menor/igual a 0.
 */
export default function CountdownOverlay() {
  // ── ESTADO ──────────────────────────────────────────────────────────────────

  /**
   * Número actual del countdown (3, 2 o 1).
   * null cuando no hay countdown activo (el componente no renderiza nada).
   */
  const [currentCount, setCurrentCount] = useState(null)

  // ── VALORES ANIMADOS ─────────────────────────────────────────────────────────

  /**
   * Escala del número: 0 (invisible/pequeño) → 1 (tamaño completo).
   * Spring elástico para dar impacto visual al número.
   * useNativeDriver: true (transform).
   */
  const scale = useRef(new Animated.Value(0)).current

  /**
   * Opacidad del número: 0 → 1 → 0 en cada tick del countdown.
   * useNativeDriver: true (opacity).
   */
  const opacity = useRef(new Animated.Value(0)).current

  /**
   * Referencia a la animación en curso.
   * Permite detenerla si llega un nuevo número antes de que termine.
   */
  const animationRef = useRef(null)

  // ── SUSCRIPCIÓN AL SOCKET ─────────────────────────────────────────────────────

  /**
   * Se suscribe al evento `countdown` al montar el componente.
   * Por cada número recibido:
   *  1. Detiene cualquier animación previa (evita glitches si el socket llega rápido)
   *  2. Reinicia los valores animados a 0
   *  3. Actualiza el número mostrado
   *  4. Lanza la animación: spring de escala + secuencia opacity (fade-in, pausa, fade-out)
   */
  useEffect(() => {
    const socket = getSocket()
    if (!socket) return

    // Handler nombrado: pasarlo a socket.off para no afectar a otros listeners
    // que puedan escuchar countdown en el futuro.
    const onCountdown = ({ count }) => {
      // Detener animación anterior si aún está corriendo
      if (animationRef.current) {
        animationRef.current.stop()
      }

      // Reiniciar valores para comenzar la animación desde cero
      scale.stopAnimation()
      opacity.stopAnimation()
      scale.setValue(0)
      opacity.setValue(0)

      setCurrentCount(count)

      // Animación paralela: spring de escala + secuencia de opacidad
      animationRef.current = Animated.parallel([
        // Spring elástico: el número "explota" en pantalla
        Animated.spring(scale, {
          toValue: 1,
          friction: 4,   // Fricción baja = rebote pronunciado
          tension: 60,
          useNativeDriver: true,
        }),
        // Secuencia: fade-in rápido → pausa 500ms → fade-out suave
        Animated.sequence([
          Animated.timing(opacity, {
            toValue: 1,
            duration: 100, // Aparece casi instantáneamente
            useNativeDriver: true,
          }),
          Animated.delay(500), // Se mantiene visible 500ms
          Animated.timing(opacity, {
            toValue: 0,
            duration: 300, // Desaparece en 300ms
            useNativeDriver: true,
          }),
        ]),
      ])

      // Limpiar la referencia al terminar para saber que no hay animación activa
      animationRef.current.start(({ finished }) => {
        if (finished) {
          animationRef.current = null
        }
      })
    }
    socket.on('countdown', onCountdown)

    // Limpieza: desuscribir y detener animaciones al desmontar
    return () => {
      socket.off('countdown', onCountdown)
      if (animationRef.current) {
        animationRef.current.stop()
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // ── RENDER ────────────────────────────────────────────────────────────────────

  /**
   * No renderizar nada si no hay countdown activo o si el número ya llegó a 0.
   * El 0 no se muestra porque el backend emite el play inmediatamente después.
   */
  if (currentCount === null || currentCount <= 0) return null

  return (
    // pointerEvents="none": puramente visual, no bloquea D-pad ni otros controles
    <View style={styles.container} pointerEvents="none">
      <Animated.Text
        style={[
          styles.number,
          {
            transform: [{ scale }],
            opacity,
          },
        ]}
      >
        {currentCount}
      </Animated.Text>
    </View>
  )
}
