/**
 * IdleScreen.jsx
 *
 * Pantalla de espera de la TV cuando no hay canción reproduciéndose.
 * Muestra:
 *  - El título de la app con efecto glow animado
 *  - Estado de dispositivos Spotify activos en la red
 *  - Cola de canciones pendientes (FlatList optimizada)
 *  - Código QR para que los usuarios se unan desde el móvil
 *  - Overlays de aplausos, countdown y banner "A continuación"
 *
 * Escucha el evento Socket.io `queue_updated` para actualizar la cola en tiempo real.
 * El botón de reproducción en cada elemento de la cola emite `play_with_countdown`.
 */

import React, { useState, useEffect, useRef, useCallback } from 'react'
import { View, Text, FlatList, Animated } from 'react-native'
import QRCode from 'react-native-qrcode-svg'
import { COLORS, SESSION_SECRET } from '../utils/constants'
import { version as APP_VERSION } from '../../package.json'
import { styles } from './IdleScreen.styles'
import { getDevices } from '../services/spotify'
import { getSocket } from '../services/socket'
import ApplauseOverlay from '../components/ApplauseOverlay'
import NextUpBanner from '../components/NextUpBanner'
import NeonBackground from '../components/NeonBackground'
import QueueItem from '../components/QueueItem'
import CountdownOverlay from '../components/CountdownOverlay'

// ── CONSTANTES ────────────────────────────────────────────────────────────────

/** URL de la web móvil que se muestra como texto de referencia bajo el QR. */
const WEB_URL = 'https://karaoke-onfire.danidev.eu'

/**
 * URL real codificada en el QR. Incluye el secreto de sesión (?s=...) para que
 * los invitados que lo escanean queden autorizados frente al backend (Vulns 2/3,
 * issue #21). Quien no escanea el QR no obtiene el secreto y no puede usar la API.
 */
const JOIN_URL = SESSION_SECRET ? `${WEB_URL}?s=${encodeURIComponent(SESSION_SECRET)}` : WEB_URL

// ── COMPONENTE PRINCIPAL ──────────────────────────────────────────────────────

/**
 * IdleScreen
 *
 * Pantalla principal de espera. Se renderiza cuando no hay canción en reproducción.
 * Gestiona la cola de canciones via Socket.io y los dispositivos Spotify via API REST.
 */
export default function IdleScreen() {
  // ── ESTADO ──────────────────────────────────────────────────────────────────

  /** Lista de dispositivos Spotify activos detectados en la cuenta del usuario. */
  const [devices, setDevices] = useState([])

  /** Cola de canciones pendientes: array de { name: string, track: TrackObject }. */
  const [queue, setQueue] = useState([])

  // ── VALORES ANIMADOS ─────────────────────────────────────────────────────────

  /**
   * Valor animado para el glow del título (0 → sin brillo, 1 → brillo máximo).
   * Usa useNativeDriver: false porque anima textShadowOpacity (propiedad de color/sombra).
   */
  const titleGlow = useRef(new Animated.Value(0)).current

  /**
   * Valor animado para el glow del borde del QR (0 → opacidad mínima, 1 → máxima).
   * Usa useNativeDriver: false porque anima shadowOpacity.
   */
  const qrGlow = useRef(new Animated.Value(0)).current

  // ── EFECTOS DE DATOS ─────────────────────────────────────────────────────────

  /**
   * Al montar el componente:
   * 1. Obtiene la lista de dispositivos Spotify activos via REST.
   * 2. Suscribe el socket al evento `queue_updated` para recibir cambios de cola.
   * Al desmontar, cancela la suscripción al socket.
   */
  useEffect(() => {
    const fetchDevices = async () => {
      try {
        const data = await getDevices()
        setDevices(data.devices || [])
      } catch (err) {
        console.log('Error devices:', err.message)
      }
    }
    fetchDevices()

    const socket = getSocket()
    if (socket) {
      // Actualiza la cola cada vez que el backend emite una nueva versión
      socket.on('queue_updated', ({ queue: updatedQueue }) => setQueue(updatedQueue))
    }
    return () => socket?.off('queue_updated')
  }, [])

  // ── EFECTOS DE ANIMACIÓN ──────────────────────────────────────────────────────

  /**
   * Inicia los loops de animación de glow al montar el componente.
   * - titleGlow: ciclo de 4s (2s subida + 2s bajada) → opacidad textShadow del título
   * - qrGlow: ciclo de 3s (1.5s subida + 1.5s bajada) → opacidad del borde del QR
   * Ambas usan useNativeDriver: false porque modifican propiedades de sombra/color.
   */
  useEffect(() => {
    const glowAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(titleGlow, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: false,
        }),
        Animated.timing(titleGlow, {
          toValue: 0,
          duration: 2000,
          useNativeDriver: false,
        }),
      ])
    )

    const qrAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(qrGlow, {
          toValue: 1,
          duration: 1500,
          useNativeDriver: false,
        }),
        Animated.timing(qrGlow, {
          toValue: 0,
          duration: 1500,
          useNativeDriver: false,
        }),
      ])
    )

    glowAnimation.start()
    qrAnimation.start()

    // Detener animaciones al desmontar para evitar memory leaks
    return () => {
      glowAnimation.stop()
      qrAnimation.stop()
    }
  }, [titleGlow, qrGlow])

  // ── MANEJADORES DE EVENTOS ────────────────────────────────────────────────────

  /**
   * Emite el evento `play_with_countdown` al backend para iniciar la reproducción
   * de una canción con el countdown animado previo.
   *
   * @param {object} track - Objeto de pista Spotify (id, name, artist, image, duration_ms)
   * @param {string} userName - Nombre del usuario que añadió la canción a la cola
   */
  const handlePlay = useCallback((track, userName) => {
    const socket = getSocket()
    socket.emit('play_with_countdown', { track, userName })
  }, [])

  /**
   * Renderiza un elemento de la cola. Memoizado con useCallback para evitar
   * re-renders innecesarios en la FlatList cuando cambia otra parte del estado.
   *
   * @param {object} item - Elemento de la cola { name, track }
   * @param {number} index - Posición del elemento en la lista (0-based)
   */
  const renderQueueItem = useCallback(({ item, index }) => (
    <QueueItem
      item={item}
      index={index}
      onPlay={handlePlay}
      isFirst={index === 0} // El primer elemento recibe el foco automático del D-pad
    />
  ), [handlePlay])

  // ── INTERPOLACIONES ANIMADAS ──────────────────────────────────────────────────

  /**
   * Interpola el valor titleGlow (0-1) a una opacidad de sombra de texto (0.5-1).
   * Produce un efecto de pulso suave en el glow neón del título.
   */
  const titleShadowOpacity = titleGlow.interpolate({
    inputRange: [0, 1],
    outputRange: [0.5, 1],
  })

  /**
   * Interpola el valor qrGlow (0-1) a una opacidad del borde del QR (0.3-0.8).
   * Produce un efecto de pulso en el borde cian del contenedor del QR.
   */
  const qrBorderOpacity = qrGlow.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 0.8],
  })

  // ── RENDER ────────────────────────────────────────────────────────────────────

  return (
    <NeonBackground>
      {/* Layout de dos columnas: izquierda (título + cola) y derecha (QR) */}
      <View style={styles.container}>

        {/* ── COLUMNA IZQUIERDA ── */}
        <View style={styles.left}>

          {/* Título con glow pulsante en rosa neón */}
          <Animated.Text
            style={[
              styles.title,
              {
                textShadowOpacity: titleShadowOpacity,
              },
            ]}
          >
            🎤 Karaoke onFire
          </Animated.Text>

          {/* Estado de dispositivos Spotify detectados */}
          <Text style={styles.subtitle}>
            {devices.length > 0
              ? `✅ ${devices.length} dispositivo(s) Spotify activo(s)`
              : 'Abre Spotify en cualquier dispositivo'}
          </Text>

          {/* Cola de canciones o mensaje vacío */}
          {queue.length > 0 ? (
            <View style={styles.queueContainer}>
              <Text style={styles.queueTitle}>Cola de canciones</Text>
              {/*
                FlatList optimizada para la TV:
                - removeClippedSubviews: descarta vistas fuera del viewport
                - maxToRenderPerBatch: renderiza de 5 en 5 para no saturar el hilo JS
                - getItemLayout: altura fija de 88px por ítem evita mediciones costosas
              */}
              <FlatList
                data={queue}
                keyExtractor={(item, i) => `${item.name}-${item.track.id}-${i}`}
                renderItem={renderQueueItem}
                scrollEnabled={true}
                showsVerticalScrollIndicator={false}
                removeClippedSubviews={true}
                maxToRenderPerBatch={5}
                windowSize={5}
                initialNumToRender={5}
                getItemLayout={(_, index) => ({
                  length: 88,    // Altura fija de cada QueueItem en píxeles
                  offset: 88 * index,
                  index,
                })}
              />
            </View>
          ) : (
            // Mensaje cuando la cola está vacía
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyQueue}>
                Escanea el QR para añadir canciones
              </Text>
            </View>
          )}
        </View>

        {/* ── COLUMNA DERECHA: QR ── */}
        <View style={styles.right}>
          {/* Contenedor del QR con borde cian pulsante */}
          <Animated.View
            style={[
              styles.qrContainer,
              {
                borderColor: COLORS.neonCyan,
                shadowOpacity: qrBorderOpacity,
              },
            ]}
          >
            {/* Código QR que apunta a la web móvil con el secreto de sesión */}
            <QRCode
              value={JOIN_URL}
              size={200}
              backgroundColor={COLORS.surface}
              color={COLORS.text}
            />
            {/* URL debajo del QR como referencia textual */}
            <Text style={styles.qrLabel}>{WEB_URL}</Text>
          </Animated.View>
          <Text style={styles.qrHint}>Escanea para unirte</Text>
        </View>

        {/* ── OVERLAYS GLOBALES ── */}
        {/* Overlay de aplausos: emojis y sparkles flotantes al recibir clap_burst */}
        <ApplauseOverlay />
        {/* Overlay de countdown: muestra 3, 2, 1 antes de iniciar una canción */}
        <CountdownOverlay />
        {/* Banner inferior: muestra "A continuación" cuando queda ~60s de canción */}
        <NextUpBanner />

        {/* Versión de la app (esquina inferior derecha) */}
        <Text style={styles.versionLabel}>v{APP_VERSION}</Text>
      </View>
    </NeonBackground>
  )
}
