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
 */

import React, { useState, useEffect, useRef } from 'react'
import { View, Text, Image, FlatList, Animated } from 'react-native'
import { styles } from './PlayerScreen.styles'
import { getSocket } from '../services/socket'
import { getLyrics } from '../services/lyrics'
import ApplauseOverlay from '../components/ApplauseOverlay'
import NextUpBanner from '../components/NextUpBanner'
import NeonBackground from '../components/NeonBackground'
import CountdownOverlay from '../components/CountdownOverlay'

// ── CONSTANTES ────────────────────────────────────────────────────────────────

/**
 * Adelanto en milisegundos aplicado al progreso para determinar la línea activa.
 * Con 800ms la letra aparece un poco antes, dando tiempo al cantante de prepararse.
 */
const LYRICS_OFFSET = 800 // adelantar 800ms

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

  /** Progreso actual de la canción en milisegundos (para la barra y el tiempo). */
  const [progress, setProgress] = useState(0)

  // ── REFS ─────────────────────────────────────────────────────────────────────

  /** Referencia a la FlatList de letras para controlar el scroll programáticamente. */
  const flatListRef = useRef(null)

  /**
   * Copia de referencia del array de letras.
   * Usada en `updateCurrentLine` para evitar capturar un closure stale del estado.
   */
  const lyricsRef = useRef([])

  /**
   * Copia de referencia del progreso actual.
   * Permite leer el progreso más reciente sin depender del ciclo de re-render.
   */
  const progressRef = useRef(0)

  // ── VALORES ANIMADOS ─────────────────────────────────────────────────────────

  /**
   * Valor animado para el glow de la portada del álbum (0 → mínimo, 1 → máximo).
   * Usa useNativeDriver: false porque anima shadowOpacity.
   */
  const albumGlow = useRef(new Animated.Value(0)).current

  /**
   * Valor animado para el glow de la barra de progreso.
   * Reservado para animación futura (actualmente interpolado pero no diferenciado en UI).
   * Usa useNativeDriver: false porque anima shadowOpacity.
   */
  const progressGlow = useRef(new Animated.Value(0)).current

  // ── EFECTOS DE ANIMACIÓN ──────────────────────────────────────────────────────

  /**
   * Inicia loops de glow al montar el componente:
   * - albumAnimation: ciclo de 4s → opacidad del halo rosa de la portada
   * - progressAnimation: ciclo de 3s → opacidad del glow de la barra de progreso
   * Ambas usan useNativeDriver: false (propiedades de sombra).
   */
  useEffect(() => {
    const albumAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(albumGlow, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: false,
        }),
        Animated.timing(albumGlow, {
          toValue: 0,
          duration: 2000,
          useNativeDriver: false,
        }),
      ])
    )

    const progressAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(progressGlow, {
          toValue: 1,
          duration: 1500,
          useNativeDriver: false,
        }),
        Animated.timing(progressGlow, {
          toValue: 0,
          duration: 1500,
          useNativeDriver: false,
        }),
      ])
    )

    albumAnimation.start()
    progressAnimation.start()

    // Limpiar animaciones al desmontar
    return () => {
      albumAnimation.stop()
      progressAnimation.stop()
    }
  }, [albumGlow, progressGlow])

  // ── EFECTOS DE DATOS / SOCKET ─────────────────────────────────────────────────

  /**
   * Suscribe el componente a los eventos Socket.io relevantes:
   *
   * `track_update`: nueva canción detectada. Actualiza estado, fetch de letras,
   *   reinicia la línea activa y el progreso.
   *
   * `progress_update`: progreso actual de la canción (~1s). Actualiza la barra
   *   y recalcula la línea activa de la letra.
   *
   * Al montar, solicita la canción actual con un pequeño delay (300ms) para
   * dar tiempo al socket a establecerse antes de emitir.
   */
  useEffect(() => {
    const socket = getSocket()
    if (!socket) return

    socket.on('track_update', async (newTrack) => {
      setTrack(newTrack)
      setProgress(newTrack.progress_ms)
      progressRef.current = newTrack.progress_ms

      // Obtener letras sincronizadas de LRCLIB para la nueva canción
      const fetchedLyrics = await getLyrics(
        newTrack.name,
        newTrack.artist,
        newTrack.album,
        newTrack.duration_ms
      )

      // Actualizar tanto el ref (para uso sincrónico) como el estado (para render)
      lyricsRef.current = fetchedLyrics || []
      setLyrics(fetchedLyrics || [])
      setCurrentLine(0)
    })

    socket.on('progress_update', ({ progress_ms }) => {
      setProgress(progress_ms)
      progressRef.current = progress_ms
      updateCurrentLine(progress_ms) // Recalcular línea activa con el nuevo progreso
    })

    // Solicitar la canción actual después de un pequeño delay para evitar race condition
    const timer = setTimeout(() => {
      socket.emit('request_current_track')
    }, 300)

    return () => {
      clearTimeout(timer)
      socket.off('track_update')
      socket.off('progress_update')
    }
  }, [])

  // ── FUNCIONES AUXILIARES ──────────────────────────────────────────────────────

  /**
   * Calcula y actualiza la línea de letra activa según el progreso de la canción.
   * Aplica LYRICS_OFFSET al progreso para adelantar la línea y da tiempo al cantante.
   * Hace scroll automático al centro de la línea activa en la FlatList.
   *
   * @param {number} progress_ms - Progreso actual de la canción en milisegundos
   */
  const updateCurrentLine = (progress_ms) => {
    const lines = lyricsRef.current
    if (!lines.length) return

    // Adelantar el progreso para que la letra aparezca antes
    const adjustedProgress = progress_ms + LYRICS_OFFSET

    // Encontrar la última línea cuyo timestamp ya ha pasado
    let idx = 0
    for (let i = 0; i < lines.length; i++) {
      if (lines[i].time <= adjustedProgress) idx = i
      else break
    }

    setCurrentLine(idx)

    // Scroll automático: centra la línea activa verticalmente en la lista
    flatListRef.current?.scrollToIndex({
      index: idx,
      animated: true,
      viewPosition: 0.5, // 0.5 = centrar la línea en el viewport
    })
  }

  /**
   * Convierte milisegundos a formato M:SS para mostrar en la barra de progreso.
   *
   * @param {number} ms - Tiempo en milisegundos
   * @returns {string} Tiempo formateado (ej: "3:45")
   */
  const formatTime = (ms) => {
    const s = Math.floor(ms / 1000)
    const m = Math.floor(s / 60)
    return `${m}:${String(s % 60).padStart(2, '0')}`
  }

  // ── INTERPOLACIONES ANIMADAS ──────────────────────────────────────────────────

  /**
   * Interpola albumGlow (0-1) a shadowOpacity (0.3-0.8).
   * Crea el efecto de pulso en el halo rosa de la portada del álbum.
   */
  const albumShadowOpacity = albumGlow.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 0.8],
  })

  /**
   * Interpola progressGlow (0-1) a shadowOpacity (0.4-1).
   * Disponible para animar el glow de la barra de progreso.
   */
  const progressShadowOpacity = progressGlow.interpolate({
    inputRange: [0, 1],
    outputRange: [0.4, 1],
  })

  // ── RENDER HELPERS ────────────────────────────────────────────────────────────

  /**
   * Renderiza una línea de letra con estilos diferenciados según su posición
   * relativa a la línea activa:
   * - lyricActive: línea actual (más grande, blanca, con glow cian)
   * - lyricPrev: línea anterior (tamaño intermedio, gris)
   * - lyricNext: línea siguiente (tamaño intermedio, gris)
   * - lyricLine (base): resto de líneas (pequeñas, opacas)
   *
   * @param {object} item - Objeto de línea { time, text }
   * @param {number} index - Índice en el array de letras
   */
  const renderLyricLine = ({ item, index }) => {
    const isActive = index === currentLine
    const isPrev = index === currentLine - 1
    const isNext = index === currentLine + 1

    return (
      <Text
        style={[
          styles.lyricLine,
          isActive && styles.lyricActive,
          isPrev && styles.lyricPrev,
          isNext && styles.lyricNext,
        ]}
      >
        {item.text}
      </Text>
    )
  }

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

  /** Porcentaje de progreso de la canción (0-100) para el ancho de la barra de progreso. */
  const progressPercent = track ? (progress / track.duration_ms) * 100 : 0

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
              {
                shadowOpacity: albumShadowOpacity,
              },
            ]}
          >
            {track.image && (
              <Image source={{ uri: track.image }} style={styles.albumArt} />
            )}
          </Animated.View>

          {/* Nombre y artista de la canción */}
          <Text style={styles.trackName} numberOfLines={2}>{track.name}</Text>
          <Text style={styles.artistName} numberOfLines={1}>{track.artist}</Text>

          {/* ── BARRA DE PROGRESO ── */}
          <View style={styles.progressContainer}>
            <View style={styles.progressBar}>
              {/* Relleno dinámico: ancho en % calculado desde progressPercent */}
              <Animated.View
                style={[
                  styles.progressFill,
                  { width: `${progressPercent}%` },
                ]}
              />
            </View>
            {/* Tiempos: progreso actual a la izquierda, duración total a la derecha */}
            <View style={styles.timeRow}>
              <Text style={styles.timeText}>{formatTime(progress)}</Text>
              <Text style={styles.timeText}>{formatTime(track.duration_ms)}</Text>
            </View>
          </View>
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
