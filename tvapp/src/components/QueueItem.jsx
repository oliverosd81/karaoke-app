/**
 * QueueItem.jsx
 *
 * Ítem de la cola de canciones en IdleScreen.
 * Muestra la portada, nombre, artista y usuario de cada canción en espera.
 *
 * Características:
 *  - Optimizado con React.memo y comparador personalizado para evitar re-renders
 *    innecesarios cuando se actualiza la cola completa.
 *  - Soporte de foco D-pad del mando Fire TV: cambia de estilo al recibir el foco
 *    (borde cian, glow, escala ligeramente mayor) y muestra el hint "▶ OK".
 *  - hasTVPreferredFocus en el primer elemento para que el mando enfoque
 *    automáticamente la primera canción al cargar la pantalla.
 *  - Al pulsar OK en el mando (o hacer clic): emite `play_with_countdown` via
 *    el callback `onPlay` pasado desde IdleScreen.
 */

import React, { memo, useState } from 'react'
import { View, Text, Image, TouchableOpacity } from 'react-native'
import { styles } from './QueueItem.styles'

// ── COMPONENTE PRINCIPAL ──────────────────────────────────────────────────────

/**
 * QueueItem
 *
 * @param {object} item - Elemento de la cola: { name: string, track: TrackObject }
 *   donde TrackObject = { id, name, artist, image, duration_ms }
 * @param {number} index - Posición en la cola (0-based), usado para mostrar #1, #2…
 * @param {function} onPlay - Callback llamado con (track, userName) al pulsar el ítem
 * @param {boolean} isFirst - Si true, este ítem recibe el foco automático del D-pad
 */
const QueueItem = memo(({ item, index, onPlay, isFirst }) => {
  // ── ESTADO DE FOCO ─────────────────────────────────────────────────────────

  /**
   * Estado de foco del elemento (true cuando el D-pad del Fire TV lo selecciona).
   * Controla el estilo visual y el hint de acción.
   */
  const [focused, setFocused] = useState(false)

  // ── RENDER ─────────────────────────────────────────────────────────────────

  return (
    <TouchableOpacity
      style={[
        styles.queueItem,
        focused && styles.queueItemFocused, // Aplica estilos de foco cuando está seleccionado
      ]}
      onPress={() => onPlay(item.track, item.name)} // Iniciar countdown y reproducción
      onFocus={() => setFocused(true)}              // D-pad entra al elemento
      onBlur={() => setFocused(false)}              // D-pad sale del elemento
      activeOpacity={0.85}
      hasTVPreferredFocus={isFirst} // Solo el primer elemento recibe foco automático al cargar
    >
      {/* Número de posición en la cola con indicador visual neón */}
      <View style={[styles.queueIndexNeon, focused && styles.queueIndexNeonFocused]}>
        <Text style={[styles.queueIndexText, focused && styles.queueIndexTextFocused]}>
          #{index + 1}
        </Text>
      </View>

      {/* Portada del álbum (solo si la canción tiene imagen) */}
      {item.track.image && (
        <Image source={{ uri: item.track.image }} style={styles.albumArt} />
      )}

      {/* Información de la canción: título, artista y nombre del usuario */}
      <View style={styles.queueInfo}>
        <Text style={styles.queueTrack} numberOfLines={1}>{item.track.name}</Text>
        <Text style={styles.queueArtist} numberOfLines={1}>{item.track.artist}</Text>
        <Text style={styles.queueUser}>🎤 {item.name}</Text>
      </View>

      {/*
        Botón de acción: cambia según el estado de foco.
        - Focused: muestra "▶ OK" en cian (indica que se puede pulsar OK en el mando)
        - Normal: muestra solo "▶" en rosa (indicador decorativo de reproducción)
      */}
      {focused ? (
        <View style={styles.playHint}>
          <Text style={styles.playHintText}>▶ OK</Text>
        </View>
      ) : (
        <View style={styles.playButton}>
          <Text style={styles.playButtonText}>▶</Text>
        </View>
      )}
    </TouchableOpacity>
  )
}, (prevProps, nextProps) => {
  /**
   * Comparador personalizado para React.memo.
   * Solo re-renderiza si cambia el ID de la pista, el nombre del usuario,
   * la posición en la cola o si el elemento pasa a ser/dejar de ser el primero.
   * Esto evita re-renders en cascada cuando se actualiza toda la cola.
   *
   * @returns {boolean} true = los props son iguales → NO re-renderizar
   */
  return (
    prevProps.item.track.id === nextProps.item.track.id &&
    prevProps.item.name === nextProps.item.name &&
    prevProps.index === nextProps.index &&
    prevProps.isFirst === nextProps.isFirst
  )
})

export default QueueItem
