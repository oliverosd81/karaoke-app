/**
 * ApplauseOverlay.jsx
 *
 * Overlay de efectos visuales de aplausos, renderizado sobre todas las pantallas.
 * Se activa cuando el backend emite el evento Socket.io `clap_burst`.
 *
 * Tipos de efectos según la intensidad:
 *
 *  1. ApplauseEmoji (👏): emojis de aplauso que flotan desde la parte inferior
 *     hacia arriba con un movimiento sinusoidal (vaivén horizontal).
 *     Siempre presentes si hay aplausos (máximo 8 simultáneos).
 *
 *  2. Sparkle: partículas circulares de colores que salen desde la parte inferior
 *     y ascienden con rotación y desvanecimiento.
 *     Aparecen siempre (2 sparkles por aplauso, máximo 6).
 *
 *  3. CelebrationEmoji: emojis grandes de celebración (🎉🎊🥳...) que aparecen
 *     en 3 posiciones fijas de la pantalla con animación spring.
 *     SOLO cuando una ráfaga de aplausos supera el umbral (CELEBRATION_BURST_THRESHOLD):
 *     el momento "the crowd goes wild" en que varios invitados aplauden a la vez.
 *
 * Todos los efectos son autolimpiantes: cada elemento se elimina del estado
 * cuando su animación termina, evitando acumulación de elementos en memoria.
 *
 * Optimización de rendimiento:
 *  - Se usa useReducer en lugar de 3 useState separados. Esto garantiza que el
 *    evento `clap_burst` cause un único re-render (en React 17, los setState
 *    fuera de eventos React no se batchean automáticamente — useReducer sí).
 *
 * IMPORTANTE: pointerEvents="none" asegura que el overlay no intercepte
 * ninguna interacción del usuario ni del mando Fire TV.
 */

import React, { useReducer, useEffect, useRef } from 'react'
import { View, Text, Animated, Dimensions } from 'react-native'
import { COLORS } from '../utils/constants'
import { getSocket } from '../services/socket'
import { styles } from './ApplauseOverlay.styles'

// ── CONSTANTES ────────────────────────────────────────────────────────────────

/** Dimensiones de la pantalla para calcular posiciones y trayectorias de animación. */
const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window')

/** Pool completo de emojis de celebración disponibles para la animación de celebración. */
const CELEBRATION_EMOJIS = ['🎉', '🎊', '🥳', '🙌', '⭐', '🔥', '💥', '🎶', '🎤', '🏆']

/**
 * Umbral de aplausos en una sola ráfaga (count del `clap_burst`, suma de todos los
 * usuarios en la ventana de batching de 150ms del backend) para disparar la
 * animación de celebración. Antes se exigía que UN usuario llegara a 5 dentro de
 * la misma ventana, condición inalcanzable porque el backend vacía el batch cada
 * 150ms. Ahora basta con que el público aplauda fuerte a la vez. Ajustable.
 */
const CELEBRATION_BURST_THRESHOLD = 5

/**
 * Selecciona 3 emojis aleatorios del pool de celebración, barajando el array.
 * @returns {string[]} Array de 3 emojis distintos.
 */
const getRandomEmojis = () => {
  const shuffled = [...CELEBRATION_EMOJIS].sort(() => Math.random() - 0.5)
  return shuffled.slice(0, 3)
}

/**
 * Posiciones horizontales fijas para los emojis de celebración.
 * Se distribuyen en tres zonas: izquierda, centro y derecha de la pantalla.
 */
const POSITIONS = [
  SCREEN_WIDTH * 0.15,        // Zona izquierda
  SCREEN_WIDTH * 0.5 - 40,   // Centro (ajuste -40 para centrar el emoji)
  SCREEN_WIDTH * 0.85 - 80,  // Zona derecha (ajuste -80 para que no se corte)
]

// ── REDUCER ────────────────────────────────────────────────────────────────────

/**
 * Estado inicial del overlay. Tres arrays independientes para cada tipo de efecto.
 */
const initialState = { emojis: [], sparkles: [], celebrations: [] }

/**
 * Reducer que gestiona todos los efectos del overlay en un único estado.
 * Garantiza que `clap_burst` cause un solo re-render en lugar de 2-3 al usar
 * múltiples useState separados en handlers de socket (no batched en React 17).
 */
function overlayReducer(state, action) {
  switch (action.type) {
    case 'BURST':
      return {
        emojis:        [...state.emojis,        ...action.emojis],
        sparkles:      [...state.sparkles,      ...action.sparkles],
        celebrations:  [...state.celebrations,  ...action.celebrations],
      }
    case 'REMOVE_EMOJI':
      return { ...state, emojis: state.emojis.filter(e => e.id !== action.id) }
    case 'REMOVE_SPARKLE':
      return { ...state, sparkles: state.sparkles.filter(s => s.id !== action.id) }
    case 'REMOVE_CELEBRATION':
      return { ...state, celebrations: state.celebrations.filter(c => c.id !== action.id) }
    default:
      return state
  }
}

// ── SUBCOMPONENTE: SPARKLE ────────────────────────────────────────────────────

/**
 * Sparkle
 *
 * Partícula circular de color que asciende desde la parte inferior de la pantalla
 * con movimiento diagonal aleatorio, rotación de 360° y fade-out al final.
 *
 * @param {string|number} id - Identificador único del sparkle
 * @param {number} startX - Posición X de inicio (px desde la izquierda)
 * @param {number} startY - Posición Y de inicio (px desde arriba)
 * @param {string} color - Color de fondo del sparkle (hex)
 * @param {function} onDone - Callback invocado al terminar la animación para limpiar el estado
 */
const Sparkle = ({ id, startX, startY, color, onDone }) => {
  /** Valor unificado de progreso (0 → 1) que controla todas las transformaciones. */
  const progress = useRef(new Animated.Value(0)).current

  /** Duración aleatoria entre 1500ms y 2500ms para variedad visual. */
  const duration = 1500 + Math.random() * 1000

  /** Desplazamiento horizontal final aleatorio (-100px a +100px). */
  const endX = (Math.random() - 0.5) * 200

  /** Desplazamiento vertical final (siempre hacia arriba: -100px a -300px). */
  const endY = -100 - Math.random() * 200

  useEffect(() => {
    Animated.timing(progress, {
      toValue: 1,
      duration,
      useNativeDriver: true,
    }).start(() => onDone(id))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const translateY = progress.interpolate({ inputRange: [0, 1], outputRange: [0, endY] })
  const translateX = progress.interpolate({ inputRange: [0, 1], outputRange: [0, endX] })
  const scale      = progress.interpolate({ inputRange: [0, 0.2, 0.7, 1], outputRange: [0, 1, 1, 0] })
  const opacity    = progress.interpolate({ inputRange: [0, 0.1, 0.6, 1], outputRange: [0, 1, 1, 0] })
  const rotate     = progress.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] })

  return (
    <Animated.View
      style={[
        styles.sparkle,
        {
          left: startX,
          top: startY,
          backgroundColor: color,
          transform: [{ translateY }, { translateX }, { scale }, { rotate }],
          opacity,
        },
      ]}
    />
  )
}

// ── SUBCOMPONENTE: CELEBRATION EMOJI ─────────────────────────────────────────

/**
 * CelebrationEmoji
 *
 * Emoji grande de celebración que aparece en una posición fija de la pantalla
 * con animación spring de entrada y fade-out al final.
 * Se muestra cuando una ráfaga de aplausos supera CELEBRATION_BURST_THRESHOLD.
 *
 * Secuencia de animación:
 *  1. Delay según posición (stagger de 120ms entre emojis)
 *  2. Spring de escala (0 → 1) + fade-in rápido (150ms)
 *  3. Pausa de 800ms en pantalla
 *  4. Fade-out + scale-out en 300ms
 *
 * @param {string} emoji - Carácter emoji a mostrar
 * @param {number} positionX - Posición horizontal fija (px)
 * @param {number} delay - Delay inicial antes de la animación (ms)
 * @param {function} onDone - Callback al terminar para limpiar el estado
 * @param {string|number} id - Identificador único
 */
const CelebrationEmoji = ({ emoji, positionX, delay, onDone, id }) => {
  const scale   = useRef(new Animated.Value(0)).current
  const opacity = useRef(new Animated.Value(0)).current

  useEffect(() => {
    Animated.sequence([
      Animated.delay(delay),
      Animated.parallel([
        Animated.spring(scale, { toValue: 1, friction: 4, tension: 80, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 1, duration: 150, useNativeDriver: true }),
      ]),
      Animated.delay(800),
      Animated.parallel([
        Animated.timing(scale,   { toValue: 0, duration: 300, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0, duration: 300, useNativeDriver: true }),
      ]),
    ]).start(() => onDone(id))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <Animated.View
      style={[
        styles.celebrationEmoji,
        { left: positionX, transform: [{ scale }], opacity },
      ]}
    >
      <Text style={styles.celebrationText}>{emoji}</Text>
    </Animated.View>
  )
}

// ── SUBCOMPONENTE: APPLAUSE EMOJI ─────────────────────────────────────────────

/**
 * ApplauseEmoji
 *
 * Emoji de aplauso (👏) que flota desde la parte inferior hacia arriba
 * con un movimiento sinusoidal horizontal (vaivén izquierda-derecha).
 *
 * @param {string|number} id - Identificador único
 * @param {number} startX - Posición X de inicio (px desde la izquierda)
 * @param {function} onDone - Callback al terminar la animación
 */
const ApplauseEmoji = ({ id, startX, onDone }) => {
  const progress = useRef(new Animated.Value(0)).current
  const duration = 2500 + Math.random() * 800

  useEffect(() => {
    Animated.timing(progress, {
      toValue: 1,
      duration,
      useNativeDriver: true,
    }).start(() => onDone(id))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const translateY = progress.interpolate({ inputRange: [0, 1],               outputRange: [0, -SCREEN_HEIGHT * 0.7] })
  const translateX = progress.interpolate({ inputRange: [0, 0.25, 0.5, 0.75, 1], outputRange: [0, 20, 0, -20, 0] })
  const opacity    = progress.interpolate({ inputRange: [0, 0.05, 0.5, 1],    outputRange: [0, 1, 1, 0] })
  const scale      = progress.interpolate({ inputRange: [0, 0.08, 0.15, 1],   outputRange: [0.5, 1.4, 1, 1] })

  return (
    <Animated.View
      style={[
        styles.emoji,
        {
          left: startX,
          transform: [{ translateY }, { translateX }, { scale }],
          opacity,
        },
      ]}
    >
      <Text style={styles.emojiText}>👏</Text>
    </Animated.View>
  )
}

// ── COMPONENTE PRINCIPAL ──────────────────────────────────────────────────────

/**
 * ApplauseOverlay
 *
 * Overlay transparente que gestiona todos los efectos visuales de aplausos.
 * Se suscribe al evento `clap_burst` del socket y genera los efectos según
 * la cantidad e intensidad de los aplausos recibidos.
 *
 * Colores disponibles para los sparkles (selección aleatoria por partícula).
 */
export default function ApplauseOverlay() {
  const [state, dispatch] = useReducer(overlayReducer, initialState)
  const { emojis, sparkles, celebrations } = state

  // ── SUSCRIPCIÓN AL SOCKET ─────────────────────────────────────────────────────

  /**
   * Suscribe al evento `clap_burst` del socket al montar.
   * El payload contiene:
   *   - count: número total de aplausos en la ventana de batching (150ms)
   *   - users: objeto { userName: count } con aplausos por usuario
   *
   * Un único dispatch('BURST') causa un solo re-render, a diferencia de
   * llamar setEmojis + setSparkles + setCelebrations por separado.
   */
  useEffect(() => {
    const socket = getSocket()
    if (!socket) return

    // Handler nombrado: pasarlo a socket.off para no borrar listeners de otros
    // componentes que pudieran escuchar clap_burst en el futuro.
    const onClapBurst = ({ count }) => {
      // Celebración cuando la ráfaga (count = suma de todos los usuarios en la
      // ventana de batching de 150ms del backend) supera el umbral.
      const isBigBurst = count >= CELEBRATION_BURST_THRESHOLD

      const newCelebrations = isBigBurst
        ? getRandomEmojis().map((emoji, i) => ({
            id: Date.now() + i + Math.random(),
            emoji,
            positionX: POSITIONS[i],
            delay: i * 120,
          }))
        : []

      const clapCount = Math.min(count, 8)
      const newEmojis = Array.from({ length: clapCount }, (_, i) => ({
        id: Date.now() + i + Math.random(),
        startX: 40 + Math.random() * (SCREEN_WIDTH - 100),
      }))

      const sparkleCount = Math.min(count * 2, 6)
      const colors = [COLORS.primary, COLORS.accent, COLORS.accentLight, '#FFE66D', '#FF6B6B']
      const newSparkles = Array.from({ length: sparkleCount }, (_, i) => ({
        id: Date.now() + i + Math.random() + 1000,
        startX: 50 + Math.random() * (SCREEN_WIDTH - 100),
        startY: SCREEN_HEIGHT - 100,
        color: colors[Math.floor(Math.random() * colors.length)],
      }))

      // Un único dispatch → un único re-render (vs. 2-3 con useState separados)
      dispatch({ type: 'BURST', emojis: newEmojis, sparkles: newSparkles, celebrations: newCelebrations })
    }
    socket.on('clap_burst', onClapBurst)

    return () => socket.off('clap_burst', onClapBurst)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // ── MANEJADORES DE LIMPIEZA ───────────────────────────────────────────────────

  const handleEmojiDone       = (id) => dispatch({ type: 'REMOVE_EMOJI',       id })
  const handleCelebrationDone = (id) => dispatch({ type: 'REMOVE_CELEBRATION', id })
  const handleSparkleDone     = (id) => dispatch({ type: 'REMOVE_SPARKLE',     id })

  // ── RENDER ────────────────────────────────────────────────────────────────────

  return (
    <View style={styles.container} pointerEvents="none">
      {sparkles.map(sparkle => (
        <Sparkle
          key={sparkle.id}
          id={sparkle.id}
          startX={sparkle.startX}
          startY={sparkle.startY}
          color={sparkle.color}
          onDone={handleSparkleDone}
        />
      ))}
      {emojis.map(emoji => (
        <ApplauseEmoji
          key={emoji.id}
          id={emoji.id}
          startX={emoji.startX}
          onDone={handleEmojiDone}
        />
      ))}
      {celebrations.map(c => (
        <CelebrationEmoji
          key={c.id}
          id={c.id}
          emoji={c.emoji}
          positionX={c.positionX}
          delay={c.delay}
          onDone={handleCelebrationDone}
        />
      ))}
    </View>
  )
}
