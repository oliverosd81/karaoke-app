/**
 * RankingScreen.jsx
 *
 * Pantalla de ranking de la sesión de karaoke.
 * Se activa cuando el usuario presiona el botón MENÚ del mando Fire TV
 * (gestionado en el componente raíz de la app).
 *
 * Muestra la clasificación de cantantes ordenada por puntuación total,
 * calculada en el backend como: 70% estrellas + 30% aplausos normalizados.
 *
 * Cada posición en el ranking incluye:
 *  - Medalla (🥇🥈🥉) o número de posición (#4, #5…)
 *  - Nombre del cantante y número de canciones cantadas
 *  - Detalle de cada canción (nombre, media de estrellas, aplausos)
 *  - Estadísticas resumidas: media de estrellas, total de aplausos, puntuación final
 *
 * Animaciones de entrada:
 *  - El título aparece con fade-in (opacity 0 → 1)
 *  - Cada ítem del ranking entra deslizando desde la izquierda con stagger de 150ms
 */

import React, { useEffect, useRef, useState } from 'react'
import { View, Text, FlatList, Animated, TouchableOpacity, BackHandler } from 'react-native'
import NeonBackground from '../components/NeonBackground'
import { getSocket } from '../services/socket'
import { styles } from './RankingScreen.styles'

// ── CONSTANTES ────────────────────────────────────────────────────────────────

/** Emojis de medalla para el podio (posiciones 1, 2 y 3). */
const MEDALS = ['🥇', '🥈', '🥉']

// ── SUBCOMPONENTE: ÍTEM DE RANKING ───────────────────────────────────────────

/**
 * RankingItem
 *
 * Renderiza una fila del ranking con animación de entrada escalonada.
 * Cada ítem desliza desde fuera de la pantalla (translateX: -100) hasta su
 * posición natural con un fade-in simultáneo.
 *
 * @param {object} item - Datos del cantante:
 *   { singerName, songCount, songs, avgStars, totalApplause, score }
 * @param {number} index - Posición en el ranking (0-based). Define el delay de entrada.
 */
const RankingItem = ({ item, index }) => {
  // ── VALORES ANIMADOS ─────────────────────────────────────────────────────────

  /**
   * Desplazamiento horizontal inicial: -100px (fuera del borde izquierdo).
   * Anima a 0 (posición natural) al montar.
   * useNativeDriver: true (transform).
   */
  const slideX = useRef(new Animated.Value(-100)).current

  /**
   * Opacidad inicial: 0 (invisible). Anima a 1 al montar.
   * useNativeDriver: true (opacity).
   */
  const opacity = useRef(new Animated.Value(0)).current

  // ── ANIMACIÓN DE ENTRADA ──────────────────────────────────────────────────────

  /**
   * Ejecuta la animación de entrada al montar el componente.
   * El delay `index * 150` crea el efecto de aparición escalonada (stagger):
   * la posición 1 entra 150ms después de la 0, la 2 a los 300ms, etc.
   */
  useEffect(() => {
    Animated.parallel([
      Animated.timing(slideX, {
        toValue: 0,
        duration: 400,
        delay: index * 150,  // Stagger: cada ítem entra 150ms más tarde que el anterior
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 1,
        duration: 400,
        delay: index * 150,
        useNativeDriver: true,
      }),
    ]).start()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  /** Si está en el podio (top 3), aplica estilos visuales especiales. */
  const isTop3 = index < 3

  return (
    <Animated.View
      style={[
        styles.rankingItem,
        isTop3 && styles.rankingItemTop,         // Borde y fondo especial para el podio
        { transform: [{ translateX: slideX }], opacity }
      ]}
    >
      {/* Medalla o número de posición */}
      <Text style={styles.medal}>
        {MEDALS[index] || `#${index + 1}`}
      </Text>

      {/* Información del cantante: nombre, canciones y detalle por canción */}
      <View style={styles.singerInfo}>
        <Text style={styles.singerName}>{item.singerName}</Text>
        <Text style={styles.songCount}>
          {item.songCount} {item.songCount === 1 ? 'canción' : 'canciones'}
        </Text>
        {/* Lista de canciones cantadas con sus métricas individuales */}
        {item.songs.map((song, i) => (
          <Text key={i} style={styles.songDetail} numberOfLines={1}>
            • {song.trackName} — ⭐{song.avgStars > 0 ? song.avgStars.toFixed(1) : 'Sin votos'} · 👏{song.applauseCount}
          </Text>
        ))}
      </View>

      {/* Estadísticas resumidas del cantante */}
      <View style={styles.statsContainer}>
        {/* Media de estrellas recibidas en todas sus canciones */}
        <View style={styles.statBox}>
          <Text style={styles.statValue}>
            {item.avgStars > 0 ? item.avgStars.toFixed(1) : '-'}
          </Text>
          <Text style={styles.statLabel}>⭐ Media</Text>
        </View>

        {/* Total de aplausos recibidos durante la sesión */}
        <View style={styles.statBox}>
          <Text style={styles.statValue}>{item.totalApplause}</Text>
          <Text style={styles.statLabel}>👏 Aplausos</Text>
        </View>

        {/* Puntuación final: 70% estrellas + 30% aplausos normalizados */}
        <View style={[styles.statBox, styles.scoreBox]}>
          <Text style={styles.scoreValue}>{item.score}</Text>
          <Text style={styles.statLabel}>Puntos</Text>
        </View>
      </View>
    </Animated.View>
  )
}

// ── COMPONENTE PRINCIPAL ──────────────────────────────────────────────────────

/**
 * RankingScreen
 *
 * @param {Array} ranking - Array de cantantes ordenado por puntuación descendente.
 *   Cada elemento: { singerName, songCount, songs, avgStars, totalApplause, score }
 * @param {function} onClose - Callback para cerrar el ranking (no usado internamente;
 *   el cierre se gestiona en el componente padre con el evento del botón MENÚ).
 */
export default function RankingScreen({ ranking, onClose }) {
  // ── VALOR ANIMADO DEL TÍTULO ──────────────────────────────────────────────────

  /**
   * Opacidad del título: 0 → 1 en 600ms al montar.
   * useNativeDriver: true (opacity).
   */
  const titleOpacity = useRef(new Animated.Value(0)).current

  /** Estado de foco para resaltar visualmente el botón activo en el D-pad. */
  const [backFocused, setBackFocused] = useState(false)
  const [exitFocused, setExitFocused] = useState(false)

  // ── ANIMACIÓN DE ENTRADA DEL TÍTULO ───────────────────────────────────────────

  useEffect(() => {
    Animated.timing(titleOpacity, {
      toValue: 1,
      duration: 600,
      useNativeDriver: true,
    }).start()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // ── RENDER ────────────────────────────────────────────────────────────────────

  return (
    <NeonBackground>
      <View style={styles.container}>

        {/* Título con fade-in */}
        <Animated.Text style={[styles.title, { opacity: titleOpacity }]}>
          🏆 Ranking de la noche
        </Animated.Text>

        {/* Lista de ítems o mensaje vacío */}
        {ranking.length === 0 ? (
          // No hay puntuaciones todavía (nadie ha cantado aún)
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>Aún no hay puntuaciones</Text>
          </View>
        ) : (
          // Lista de cantantes con animación escalonada de entrada
          <FlatList
            data={ranking}
            keyExtractor={(item) => item.singerName}
            renderItem={({ item, index }) => (
              <RankingItem item={item} index={index} />
            )}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.list}
          />
        )}

        {/* Botones de acción: volver al karaoke o salir de la app */}
        <View style={styles.actionsRow}>
          <TouchableOpacity
            style={[styles.actionButton, backFocused && styles.actionButtonFocused]}
            onPress={onClose}
            onFocus={() => setBackFocused(true)}
            onBlur={() => setBackFocused(false)}
            hasTVPreferredFocus
            activeOpacity={0.85}
          >
            <Text style={styles.actionButtonText}>⬅  Volver al karaoke</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionButton, styles.exitButton, exitFocused && styles.exitButtonFocused]}
            onPress={() => {
              // Notificar al backend que la sesión termina explícitamente. Sin esto
              // dependeríamos del grace period de 5 min y los móviles se quedarían
              // logueados ese tiempo aunque nadie esté usando ya la TV.
              getSocket()?.emit('end_session')
              BackHandler.exitApp()
            }}
            onFocus={() => setExitFocused(true)}
            onBlur={() => setExitFocused(false)}
            activeOpacity={0.85}
          >
            <Text style={[styles.actionButtonText, styles.exitButtonText]}>⏻  Salir de la app</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.closeHint}>También puedes pulsar ATRÁS para volver</Text>
      </View>
    </NeonBackground>
  )
}
