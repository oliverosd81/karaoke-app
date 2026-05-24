/**
 * PlayerScreen.jsx
 *
 * Pantalla de reproducción activa de la TV.
 * Se muestra mientras hay una canción en curso y presenta:
 *  - Sidebar izquierdo: portada del álbum (con glow animado), nombre de la canción,
 *    artista y barra de progreso con tiempos.
 *  - Área derecha: letra sincronizada con la canción obtenida de LRCLIB,
 *    con highlight de la línea activa y scroll automático.
 *  - Overlays: aplausos, banner "A continuación" y countdown.
 *
 * Sincronización de letras:
 *  - Escucha `progress_update` (cada ~1s desde el backend) para determinar la línea activa.
 *  - Aplica un offset de +800ms (LYRICS_OFFSET) para que la letra aparezca ligeramente
 *    antes de que el cantante necesite cantarla.
 *  - Hace scroll automático al centro de la línea activa mediante FlatList.scrollToIndex.
 *
 * Optimizaciones de rendimiento:
 *  - La barra de progreso está extraída en <ProgressBar> con su propio listener de socket,
 *    evitando que PlayerScreen re-renderice cada segundo.
 *  - `progress_update` solo llama setCurrentLine cuando el índice de la línea cambia,
 *    reduciendo re-renders de ~60/min a ~1 cada pocos segundos.
 *  - LyricLine está memoizado con React.memo: solo re-renderiza las 3 líneas afectadas
 *    por el cambio (activa, anterior y siguiente).
 *  - renderLyricLine está memoizado con useCallback para estabilizar la referencia
 *    entre renders de la FlatList.
 */

import React, { useState, useEffect, useRef, useCallback, memo } from 'react'
import { View, Text, Image, FlatList, Animated } from 'react-native'
import { styles } from './PlayerScreen.styles'
import { getSocket } from '../services/socket'
import { getLyrics } from '../services/lyrics'
import ApplauseOverlay from '../components/ApplauseOverlay'
import NextUpBanner from '../components/NextUpBanner'
import NeonBackground from '../components/NeonBackground'
import CountdownOverlay from '../components/CountdownOverlay'
import ProgressBar from '../components/ProgressBar'

// ── CONSTANTES ────────────────────────────────────────────────────────────────

/**
 * Adelanto en milisegundos aplicado al progreso para determinar la línea activa.
 * Con 800ms la letra aparece un poco antes, dando tiempo al cantante de prepararse.
 */
const LYRICS_OFFSET = 800

// ── SUBCOMPONENTE: LÍNEA DE LETRA ─────────────────────────────────────────────

/**
 * LyricLine
 *
 * Renderiza una línea de letra con estilos diferenciados según su posición
 * respecto a la línea activa. Memoizado con React.memo para que solo re-renderice
 * cuando alguna de sus props cambia — en la práctica, solo las 3 líneas adyacentes
 * al cambio (activa, anterior, siguiente) se re-renderizan por cada avance de letra.
 */
const LyricLine = memo(({ item, index, currentLine }) => {
  const isActive = index === currentLine
  const isPrev   = index === currentLine - 1
  const isNext   = index === currentLine + 1

  return (
    <Text
      style={[
        styles.lyricLine,
        isActive && styles.lyricActive,
        isPrev   && styles.lyricPrev,
        isNext   && styles.lyricNext,
      ]}
    >
      {item.text}
    </Text>
  )
})

// ── COMPONENTE PRINCIPAL ──────────────────────────────────────────────────────

/**
 * PlayerScreen
 *
 * Pantalla de reproducción. Muestra la portada, datos de la canción, barra de
 * progreso y la letra sincronizada. No tiene controles de reproducción propios —
 * toda la lógica de control está en el backend + Spotify Connect API.
 */
export default function PlayerScreen() {
  // ── ESTADO ──────────────────────────────────────────────────────────────────

  /** Objeto de la canción actual: { name, artist, album, image, duration_ms, progress_ms }. */
  const [track, setTrack] = useState(null)

  /** Array de líneas de letra: [{ time: number (ms), text: string }]. */
  const [lyrics, setLyrics] = useState([])

  /** Índice de la línea de letra actualmente activa (resaltada). */
  const [currentLine, setCurrentLine] = useState(0)

  // ── REFS ─────────────────────────────────────────────────────────────────────

  /** Referencia a la FlatList de letras para controlar el scroll programáticamente. */
  const flatListRef = useRef(null)

  /**
   * Copia de referencia del array de letras.
   * Usada en el handler de progress_update para evitar closure stale del estado.
   */
  const lyricsRef = useRef([])

  /**
   * Copia de referencia del índice de línea activa.
   * Permite comparar sin re-render para saber si el índice cambió realmente.
   */
  const currentLineRef = useRef(0)

  // ── VALORES ANIMADOS ─────────────────────────────────────────────────────────

  /**
   * Valor animado para el glow de la portada del álbum (0 → mínimo, 1 → máximo).
   * Usa useNativeDriver: false porque anima shadowOpacity (propiedad no soportada
   * por el native driver — solo transform y opacity están soportadas).
   */
  const albumGlow = useRef(new Animated.Value(0)).current

  // ── EFECTOS DE ANIMACIÓN ──────────────────────────────────────────────────────

  /**
   * Inicia el loop de glow de la portada al montar el componente.
   * Ciclo de 4s (2s subida + 2s bajada) → pulso suave del halo rosa.
   */
  useEffect(() => {
    const albumAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(albumGlow, { toValue: 1, duration: 2000, useNativeDriver: false }),
        Animated.timing(albumGlow, { toValue: 0, duration: 2000, useNativeDriver: false }),
      ])
    )
    albumAnimation.start()
    return () => albumAnimation.stop()
  }, [albumGlow])

  // ── EFECTOS DE DATOS / SOCKET ─────────────────────────────────────────────────

  /**
   * Suscribe el componente a los eventos Socket.io relevantes:
   *
   * `track_update`: nueva canción detectada. Actualiza estado, fetch de letras,
   *   reinicia la línea activa.
   *
   * `progress_update`: progreso actual (~1s). Solo llama setCurrentLine si el
   *   índice de la línea activa cambió realmente (evita re-renders innecesarios).
   *   La barra de progreso la gestiona <ProgressBar> de forma independiente.
   *
   * Al montar, solicita la canción actual con un pequeño delay (300ms) para
   * dar tiempo al socket a establecerse antes de emitir.
   */
  useEffect(() => {
    const socket = getSocket()
    if (!socket) return

    const trackUpdateHandler = async (newTrack) => {
      setTrack(newTrack)
      currentLineRef.current = 0
      setCurrentLine(0)

      const fetchedLyrics = await getLyrics(
        newTrack.name,
        newTrack.artist,
        newTrack.album,
        newTrack.duration_ms
      )
      lyricsRef.current = fetchedLyrics || []
      setLyrics(fetchedLyrics || [])
    }

    const progressUpdateHandler = ({ progress_ms }) => {
      const lines = lyricsRef.current
      if (!lines.length) return

      // Adelantar el progreso para que la letra aparezca antes
      const adjustedProgress = progress_ms + LYRICS_OFFSET
      let idx = 0
      for (let i = 0; i < lines.length; i++) {
        if (lines[i].time <= adjustedProgress) idx = i
        else break
      }

      // Solo actualizar estado (y disparar re-render) si la línea realmente cambió
      if (idx !== currentLineRef.current) {
        currentLineRef.current = idx
        setCurrentLine(idx)
        flatListRef.current?.scrollToIndex({
          index: idx,
          animated: true,
          viewPosition: 0.5,
        })
      }
    }

    socket.on('track_update', trackUpdateHandler)
    socket.on('progress_update', progressUpdateHandler)

    const timer = setTimeout(() => {
      socket.emit('request_current_track')
    }, 300)

    // Importante pasar la referencia exacta del handler a socket.off, no llamarlo
    // sin argumento (eso eliminaría los listeners de otros componentes, como el
    // de ProgressBar que también escucha progress_update).
    return () => {
      clearTimeout(timer)
      socket.off('track_update', trackUpdateHandler)
      socket.off('progress_update', progressUpdateHandler)
    }
  }, [])

  // ── RENDER HELPERS ────────────────────────────────────────────────────────────

  /**
   * Renderiza una línea de letra. Memoizado con useCallback para que la FlatList
   * no reciba una nueva referencia de función en cada render, lo que invalidaría
   * su optimización interna de items.
   */
  const renderLyricLine = useCallback(({ item, index }) => (
    <LyricLine item={item} index={index} currentLine={currentLine} />
  ), [currentLine])

  // ── INTERPOLACIONES ANIMADAS ──────────────────────────────────────────────────

  /**
   * Interpola albumGlow (0-1) a shadowOpacity (0.3-0.8).
   * Crea el efecto de pulso en el halo rosa de la portada del álbum.
   */
  const albumShadowOpacity = albumGlow.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 0.8],
  })

  // ── ESTADO DE CARGA ───────────────────────────────────────────────────────────

  /**
   * Pantalla de espera si aún no se ha recibido información de la canción actual.
   * Ocurre brevemente al navegar a esta pantalla antes del primer `track_update`.
   */
  if (!track) {
    return (
      <NeonBackground particleIntensity="low">
        <View style={styles.empty}>
          <Text style={styles.emptyText}>Esperando canción...</Text>
          <Text style={styles.emptySubtext}>La letra aparecerá aquí</Text>
        </View>
      </NeonBackground>
    )
  }

  // ── RENDER PRINCIPAL ──────────────────────────────────────────────────────────

  return (
    <NeonBackground particleIntensity="low">
      <View style={styles.container}>

        {/* ── SIDEBAR IZQUIERDO: INFO DE LA CANCIÓN ── */}
        <View style={styles.sidebar}>

          {/* Portada del álbum con halo rosa pulsante */}
          <Animated.View
            style={[
              styles.albumContainer,
              { shadowOpacity: albumShadowOpacity },
            ]}
          >
            {track.image && (
              <Image source={{ uri: track.image }} style={styles.albumArt} />
            )}
          </Animated.View>

          {/* Nombre y artista de la canción */}
          <Text style={styles.trackName} numberOfLines={2}>{track.name}</Text>
          <Text style={styles.artistName} numberOfLines={1}>{track.artist}</Text>

          {/*
            Barra de progreso aislada en su propio componente.
            key={track.id} garantiza que se recrea (y resetea) al cambiar canción.
            Gestiona su propio listener de progress_update → no afecta a PlayerScreen.
          */}
          <ProgressBar
            key={track.id}
            durationMs={track.duration_ms}
            initialProgress={track.progress_ms}
          />
        </View>

        {/* ── ÁREA DERECHA: LETRA SINCRONIZADA ── */}
        <View style={styles.lyricsContainer}>
          {lyrics.length > 0 ? (
            /*
              FlatList de letras:
              - scrollEnabled: false → el scroll lo controla scrollToIndex, no el usuario
              - onScrollToIndexFailed: reintento con delay de 200ms si el índice
                no está renderizado aún (ocurre si la FlatList aún está midiendo)
            */
            <FlatList
              ref={flatListRef}
              data={lyrics}
              keyExtractor={(_, i) => String(i)}
              renderItem={renderLyricLine}
              scrollEnabled={false}
              showsVerticalScrollIndicator={false}
              onScrollToIndexFailed={(info) => {
                setTimeout(() => {
                  flatListRef.current?.scrollToIndex({
                    index: info.index,
                    animated: true,
                    viewPosition: 0.5,
                  })
                }, 200)
              }}
            />
          ) : (
            // Mensaje cuando LRCLIB no encontró letra para la canción
            <View style={styles.noLyrics}>
              <Text style={styles.noLyricsText}>No hay letra disponible</Text>
            </View>
          )}
        </View>

        {/* ── OVERLAYS GLOBALES ── */}
        {/* Aplausos flotantes al recibir clap_burst */}
        <ApplauseOverlay />
        {/* Banner "A continuación" cuando queda ~60s */}
        <NextUpBanner />
        {/* Countdown 3,2,1 antes de cada canción */}
        <CountdownOverlay />
      </View>
    </NeonBackground>
  )
}
