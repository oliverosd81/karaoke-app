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
 *     SOLO si algún usuario ha aplaudido 5 o más veces seguidas (heavyUser).
 *
 * Todos los efectos son autolimpiantes: cada elemento se elimina del estado
 * cuando su animación termina, evitando acumulación de elementos en memoria.
 *
 * IMPORTANTE: pointerEvents="none" asegura que el overlay no intercepte
 * ninguna interacción del usuario ni del mando Fire TV.
 */

import React, { useState, useEffect, useRef } from 'react'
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
    }).start(() => onDone(id)) // Notificar al padre para eliminar del array
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Interpolaciones derivadas del progreso unificado

  /** Movimiento vertical: 0 → endY (ascenso). */
  const translateY = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, endY],
  })

  /** Movimiento horizontal: 0 → endX (deriva aleatoria). */
  const translateX = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, endX],
  })

  /** Escala: aparece rápido (0→1 en 20%), se mantiene y desaparece al final. */
  const scale = progress.interpolate({
    inputRange: [0, 0.2, 0.7, 1],
    outputRange: [0, 1, 1, 0],
  })

  /** Opacidad: aparece en el 10%, se mantiene hasta el 60%, luego fade-out. */
  const opacity = progress.interpolate({
    inputRange: [0, 0.1, 0.6, 1],
    outputRange: [0, 1, 1, 0],
  })

  /** Rotación completa de 360° durante toda la animación. */
  const rotate = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  })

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
 * Se muestra cuando un usuario ha aplaudido 5 o más veces consecutivas.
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
  /** Escala: 0 (invisible) → 1 (tamaño completo). Spring elástico. */
  const scale = useRef(new Animated.Value(0)).current

  /** Opacidad: 0 → 1 → 0 a lo largo de la secuencia. */
  const opacity = useRef(new Animated.Value(0)).current

  useEffect(() => {
    Animated.sequence([
      Animated.delay(delay), // Stagger: esperar antes de mostrar

      // Aparición: spring + fade-in simultáneos
      Animated.parallel([
        Animated.spring(scale, {
          toValue: 1,
          friction: 4,   // Fricción baja = rebote pronunciado
          tension: 80,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 1,
          duration: 150,
          useNativeDriver: true,
        }),
      ]),

      // Pausa en pantalla
      Animated.delay(800),

      // Desaparición: scale + fade-out simultáneos
      Animated.parallel([
        Animated.timing(scale, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
      ]),
    ]).start(() => onDone(id)) // Notificar al padre al terminar
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <Animated.View
      style={[
        styles.celebrationEmoji,
        {
          left: positionX,
          transform: [{ scale }],
          opacity,
        },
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
 * Trayectoria vertical: 0 → -70% de la altura de pantalla.
 * Vaivén horizontal: 0 → +20 → 0 → -20 → 0 (movimiento suave de balanceo).
 * Escala: aparece grande (1.4x) y se normaliza rápidamente al 100%.
 * Opacidad: aparece en el 5% y desaparece en el 100% de la trayectoria.
 *
 * @param {string|number} id - Identificador único
 * @param {number} startX - Posición X de inicio (px desde la izquierda)
 * @param {function} onDone - Callback al terminar la animación
 */
const ApplauseEmoji = ({ id, startX, onDone }) => {
  /** Progreso unificado (0 → 1) que controla el movimiento. */
  const progress = useRef(new Animated.Value(0)).current

  /** Duración aleatoria entre 2500ms y 3300ms para variedad visual. */
  const duration = 2500 + Math.random() * 800

  useEffect(() => {
    Animated.timing(progress, {
      toValue: 1,
      duration,
      useNativeDriver: true,
    }).start(() => onDone(id))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  /** Ascenso vertical hasta el 70% de la altura de pantalla. */
  const translateY = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -SCREEN_HEIGHT * 0.7],
  })

  /** Vaivén horizontal sinusoidal (4 oscilaciones durante el ascenso). */
  const translateX = progress.interpolate({
    inputRange: [0, 0.25, 0.5, 0.75, 1],
    outputRange: [0, 20, 0, -20, 0],
  })

  /** Fade-in rápido y fade-out gradual en la segunda mitad del recorrido. */
  const opacity = progress.interpolate({
    inputRange: [0, 0.05, 0.5, 1],
    outputRange: [0, 1, 1, 0],
  })

  /** Aparece grande (1.4x), se normaliza rápido y se mantiene estable. */
  const scale = progress.interpolate({
    inputRange: [0, 0.08, 0.15, 1],
    outputRange: [0.5, 1.4, 1, 1],
  })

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
  // ── ESTADO ──────────────────────────────────────────────────────────────────

  /** Array de emojis 👏 activos: [{ id, startX }]. */
  const [emojis, setEmojis] = useState([])

  /** Array de emojis de celebración activos: [{ id, emoji, positionX, delay }]. */
  const [celebrations, setCelebrations] = useState([])

  /** Array de sparkles activos: [{ id, startX, startY, color }]. */
  const [sparkles, setSparkles] = useState([])

  // ── SUSCRIPCIÓN AL SOCKET ─────────────────────────────────────────────────────

  /**
   * Suscribe al evento `clap_burst` del socket al montar.
   * El payload contiene:
   *   - count: número total de aplausos en la ventana de batching (150ms)
   *   - users: objeto { userName: count } con aplausos por usuario
   *
   * Lógica de intensidad:
   *   - Si hay un "heavyUser" (≥5 aplausos): lanza emojis de celebración
   *   - Siempre: lanza emojis 👏 (hasta 8) y sparkles de colores (hasta 6)
   */
  useEffect(() => {
    const socket = getSocket()
    if (!socket) return

    socket.on('clap_burst', ({ count, users }) => {
      // Detectar si algún usuario aplaudió 5 o más veces en la ventana
      const heavyUser = Object.entries(users).find(([_, c]) => c >= 5)

      if (heavyUser) {
        // Celebración especial: 3 emojis grandes en posiciones fijas con stagger
        const emojisToShow = getRandomEmojis()
        const newCelebrations = emojisToShow.map((emoji, i) => ({
          id: Date.now() + i + Math.random(),
          emoji,
          positionX: POSITIONS[i],
          delay: i * 120, // 0ms, 120ms, 240ms — stagger de aparición
        }))
        setCelebrations(prev => [...prev, ...newCelebrations])
      }

      // Emojis 👏 flotantes (limitados a 8 para no saturar la pantalla)
      const clapCount = Math.min(count, 8)
      const newEmojis = Array.from({ length: clapCount }, (_, i) => ({
        id: Date.now() + i + Math.random(),
        startX: 40 + Math.random() * (SCREEN_WIDTH - 100), // Posición X aleatoria
      }))

      // Sparkles de colores (2 por aplauso, máximo 6)
      const sparkleCount = Math.min(count * 2, 6)
      const colors = [COLORS.primary, COLORS.accent, COLORS.accentLight, '#FFE66D', '#FF6B6B']
      const newSparkles = Array.from({ length: sparkleCount }, (_, i) => ({
        id: Date.now() + i + Math.random() + 1000, // +1000 para evitar colisión de IDs con emojis
        startX: 50 + Math.random() * (SCREEN_WIDTH - 100),
        startY: SCREEN_HEIGHT - 100, // Nacen en la parte inferior de la pantalla
        color: colors[Math.floor(Math.random() * colors.length)],
      }))

      setEmojis(prev => [...prev, ...newEmojis])
      setSparkles(prev => [...prev, ...newSparkles])
    })

    return () => socket.off('clap_burst')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // ── MANEJADORES DE LIMPIEZA ───────────────────────────────────────────────────

  /** Elimina un emoji 👏 del estado al terminar su animación. */
  const handleEmojiDone = (id) => setEmojis(prev => prev.filter(e => e.id !== id))

  /** Elimina un emoji de celebración del estado al terminar su animación. */
  const handleCelebrationDone = (id) => setCelebrations(prev => prev.filter(c => c.id !== id))

  /** Elimina un sparkle del estado al terminar su animación. */
  const handleSparkleDone = (id) => setSparkles(prev => prev.filter(s => s.id !== id))

  // ── RENDER ────────────────────────────────────────────────────────────────────

  return (
    // pointerEvents="none": el overlay es puramente visual, no bloquea interacciones
    <View style={styles.container} pointerEvents="none">

      {/* Sparkles de colores ascendentes */}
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

      {/* Emojis 👏 flotantes con vaivén */}
      {emojis.map(emoji => (
        <ApplauseEmoji
          key={emoji.id}
          id={emoji.id}
          startX={emoji.startX}
          onDone={handleEmojiDone}
        />
      ))}

      {/* Emojis grandes de celebración (solo con heavyUser) */}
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
