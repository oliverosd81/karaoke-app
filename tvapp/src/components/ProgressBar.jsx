/**
 * ProgressBar.jsx
 *
 * Barra de progreso de la canción extraída como componente aislado.
 * Se suscribe directamente a `progress_update` del socket para re-renderizarse
 * de forma independiente, evitando que PlayerScreen re-renderice su árbol completo
 * (incluida la FlatList de letras) cada segundo.
 *
 * Props:
 *  - durationMs: duración total de la canción en ms (viene de track.duration_ms)
 *  - initialProgress: progreso al montar el componente (viene de track.progress_ms)
 *
 * Usar con key={track.id} en el padre para resetear automáticamente al cambiar canción.
 */

import React, { useState, useEffect } from 'react'
import { View, Text } from 'react-native'
import { getSocket } from '../services/socket'
import { styles } from '../screens/PlayerScreen.styles'

export default function ProgressBar({ durationMs, initialProgress }) {
  /** Progreso actual en ms — aislado del estado de PlayerScreen. */
  const [progress, setProgress] = useState(initialProgress || 0)

  useEffect(() => {
    const socket = getSocket()
    if (!socket) return
    // Importante: guardar referencia al handler y pasarla a socket.off, si no
    // se eliminan TODOS los listeners de 'progress_update' incluyendo el de
    // PlayerScreen (que mueve las letras). Esto causaba que las letras se
    // congelaran a partir de la segunda canción, cuando key={track.id}
    // forzaba el remount de este componente.
    const handler = ({ progress_ms }) => setProgress(progress_ms)
    socket.on('progress_update', handler)
    return () => socket.off('progress_update', handler)
  }, [])

  const progressPercent = durationMs ? (progress / durationMs) * 100 : 0

  const formatTime = (ms) => {
    const s = Math.floor(ms / 1000)
    const m = Math.floor(s / 60)
    return `${m}:${String(s % 60).padStart(2, '0')}`
  }

  return (
    <View style={styles.progressContainer}>
      <View style={styles.progressBar}>
        <View style={[styles.progressFill, { width: `${progressPercent}%` }]} />
      </View>
      <View style={styles.timeRow}>
        <Text style={styles.timeText}>{formatTime(progress)}</Text>
        <Text style={styles.timeText}>{formatTime(durationMs)}</Text>
      </View>
    </View>
  )
}
