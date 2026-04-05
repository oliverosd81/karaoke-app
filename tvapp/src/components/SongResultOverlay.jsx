/**
 * SongResultOverlay.jsx
 *
 * Overlay de resultado que se muestra al terminar cada canción.
 * Aparece centrado en pantalla con un fondo semitransparente y una tarjeta
 * de resumen que incluye:
 *  - Nombre del cantante
 *  - Nombre de la canción y artista
 *  - Puntuación de estrellas (media de votos recibidos, 1-5)
 *  - Número total de votos
 *  - Total de aplausos recibidos durante la canción
 *
 * Ciclo de vida:
 *  1. Al montar: animación de entrada (spring scale + fade-in).
 *  2. Tras 6 segundos: animación de salida (scale 0 + fade-out).
 *  3. Al finalizar la salida: se llama a `onDone()` para que el padre
 *     desmonte el overlay y avance al siguiente estado.
 *
 * Animaciones:
 *  - scale: Animated.spring (entrada) + Animated.timing (salida) — useNativeDriver: true
 *  - opacity: Animated.timing — useNativeDriver: true
 *
 * NOTA: onDone se guarda en un ref (onDoneRef) para evitar el problema de
 * closure stale: si onDone cambia entre renders, el timer siempre invoca
 * la versión más reciente.
 */

import React, { useEffect, useRef } from 'react'
import { View, Text, Animated } from 'react-native'
import { styles } from './SongResultOverlay.styles'

// ── CONSTANTES DE ESTILO INLINE ──────────────────────────────────────────────

/** Estilo para estrellas activas (rellenadas): dorado. */
const starActiveStyle = { color: '#FFD700' }

/** Estilo para estrellas inactivas (vacías): gris muy oscuro. */
const starInactiveStyle = { color: '#333' }

// ── SUBCOMPONENTE: DISPLAY DE ESTRELLAS ───────────────────────────────────────

/**
 * StarDisplay
 *
 * Renderiza una fila de 5 estrellas (★) con colores diferenciados según
 * si están por encima o por debajo del rating promedio.
 *
 * @param {number} rating - Puntuación media de 1 a 5 (puede ser decimal: 3.7)
 */
const StarDisplay = ({ rating }) => {
  const stars = []

  // Generar 5 estrellas: activas si su índice es <= al rating redondeado
  for (let i = 1; i <= 5; i++) {
    stars.push(
      <Text
        key={i}
        style={[styles.star, i <= Math.round(rating) ? starActiveStyle : starInactiveStyle]}
      >
        ★
      </Text>
    )
  }

  return <View style={styles.starsRow}>{stars}</View>
}

// ── COMPONENTE PRINCIPAL ──────────────────────────────────────────────────────

/**
 * SongResultOverlay
 *
 * @param {object} song - Datos del resultado de la canción:
 *   {
 *     singerName: string,    — Nombre del cantante
 *     trackName: string,     — Nombre de la canción
 *     artist: string,        — Artista de la canción
 *     totalVotes: number,    — Número total de votos recibidos
 *     avgStars: number,      — Media de estrellas (0 si no hay votos)
 *     applauseCount: number  — Total de aplausos recibidos
 *   }
 * @param {function} onDone - Callback invocado cuando termina la animación de salida.
 *   El padre lo usa para desmontar el overlay y continuar con el flujo.
 */
export default function SongResultOverlay({ song, onDone }) {
  // ── VALORES ANIMADOS ─────────────────────────────────────────────────────────

  /**
   * Escala de la tarjeta: 0 (invisible) → 1 (tamaño completo) → 0 (oculto).
   * useNativeDriver: true (transform scale).
   */
  const scale = useRef(new Animated.Value(0)).current

  /**
   * Opacidad del overlay: 0 → 1 → 0.
   * useNativeDriver: true (opacity).
   */
  const opacity = useRef(new Animated.Value(0)).current

  // ── REF DE onDone ─────────────────────────────────────────────────────────────

  /**
   * Ref que siempre apunta a la versión más reciente de onDone.
   * Evita que el setTimeout capture una versión stale del callback.
   */
  const onDoneRef = useRef(onDone)
  useEffect(() => { onDoneRef.current = onDone }) // Actualizar el ref en cada render

  // ── ANIMACIÓN COMPLETA ────────────────────────────────────────────────────────

  /**
   * Al montar el componente:
   * 1. Animación de entrada: spring de escala (0→1) + fade-in en 300ms.
   * 2. Timer de 6000ms: animación de salida scale + fade-out en 400ms.
   * 3. Al finalizar la salida: invocar onDone() para que el padre desmonte.
   *
   * El return del useEffect limpia el timer si el componente se desmonta
   * antes de que expire (evita llamar a onDone en un componente desmontado).
   */
  useEffect(() => {
    // Animación de entrada: spring elástico + fade-in simultáneos
    Animated.parallel([
      Animated.spring(scale, {
        toValue: 1,
        friction: 6,   // Fricción media — rebote suave sin exceso
        tension: 50,
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start()

    // Timer de 6s: después del tiempo de visualización, animar la salida
    const timer = setTimeout(() => {
      Animated.parallel([
        Animated.timing(scale, {
          toValue: 0,
          duration: 400,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0,
          duration: 400,
          useNativeDriver: true,
        }),
      ]).start(() => onDoneRef.current()) // Invocar onDone al finalizar la salida
    }, 6000) // Duración de visualización: 6 segundos

    return () => clearTimeout(timer) // Limpieza si el componente se desmonta antes
  }, [opacity, scale])

  // ── RENDER ────────────────────────────────────────────────────────────────────

  return (
    // Fondo oscuro semitransparente sobre toda la pantalla
    // pointerEvents="none": no bloquea el D-pad ni otras interacciones
    <View style={styles.overlay} pointerEvents="none">

      {/* Tarjeta de resultado con animación de escala y opacidad */}
      <Animated.View
        style={[
          styles.card,
          { transform: [{ scale }], opacity }
        ]}
      >
        {/* Etiqueta superior "CANCIÓN FINALIZADA" */}
        <Text style={styles.finishedLabel}>Canción finalizada</Text>

        {/* Nombre del cantante con glow rosa */}
        <Text style={styles.singerName}>🎤 {song.singerName}</Text>

        {/* Nombre de la canción y artista */}
        <Text style={styles.trackName} numberOfLines={1}>{song.trackName}</Text>
        <Text style={styles.artistName} numberOfLines={1}>{song.artist}</Text>

        {/* Separador horizontal */}
        <View style={styles.divider} />

        {/* Sección de votación: estrellas y conteo de votos, o mensaje "Sin votos" */}
        {song.totalVotes > 0 ? (
          <>
            {/* Fila de 5 estrellas con las activas en dorado */}
            <StarDisplay rating={song.avgStars} />

            {/* Media numérica de estrellas */}
            <Text style={styles.avgStars}>{song.avgStars.toFixed(1)} / 5.0</Text>

            {/* Número de votos recibidos */}
            <Text style={styles.voteCount}>
              {song.totalVotes} {song.totalVotes === 1 ? 'voto' : 'votos'}
            </Text>
          </>
        ) : (
          // Mensaje cuando nadie votó durante la canción
          <Text style={styles.noVotes}>Sin votos esta vez</Text>
        )}

        {/* Total de aplausos recibidos */}
        <View style={styles.applauseRow}>
          <Text style={styles.applauseIcon}>👏</Text>
          <Text style={styles.applauseCount}>{song.applauseCount} aplausos</Text>
        </View>
      </Animated.View>
    </View>
  )
}
