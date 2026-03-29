import React, { useState, useEffect, useRef } from 'react'
import { View, Text, StyleSheet, Animated } from 'react-native'
import { COLORS, FONTS } from '../utils/constants'
import { getSocket } from '../services/socket'

export default function NextUpBanner() {
  const [nextItem, setNextItem] = useState(null)
  const slideY = useRef(new Animated.Value(100)).current
  const opacity = useRef(new Animated.Value(0)).current

  useEffect(() => {
    const socket = getSocket()
    if (!socket) return

    socket.on('progress_update', ({ progress_ms, is_playing }) => {
      // Este evento lo manejamos desde el backend
    })

    socket.on('show_next_up', ({ name, track }) => {
      setNextItem({ name, track })
      Animated.parallel([
        Animated.spring(slideY, {
          toValue: 0,
          friction: 8,
          tension: 60,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start()
    })

    socket.on('track_update', () => {
      Animated.parallel([
        Animated.timing(slideY, {
          toValue: 100,
          duration: 400,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0,
          duration: 400,
          useNativeDriver: true,
        }),
      ]).start(() => setNextItem(null))
    })

    return () => {
      socket.off('show_next_up')
      socket.off('track_update')
      socket.off('progress_update')
    }
  }, [])

  if (!nextItem) return null

  return (
    <Animated.View
      style={[
        styles.container,
        { transform: [{ translateY: slideY }], opacity }
      ]}
    >
      <Text style={styles.label}>A continuación</Text>
      <View style={styles.content}>
        <Text style={styles.micro}>🎤</Text>
        <View style={styles.info}>
          <Text style={styles.trackName} numberOfLines={1}>
            {nextItem.track.name}
          </Text>
          <Text style={styles.userName}>👤 {nextItem.name}</Text>
        </View>
      </View>
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 32,
    left: 32,
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 16,
    minWidth: 280,
    maxWidth: 360,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.primary,
    zIndex: 100,
  },
  label: {
    fontSize: 11,
    color: COLORS.primary,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 8,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  micro: {
    fontSize: 28,
  },
  info: {
    flex: 1,
  },
  trackName: {
    fontSize: FONTS.medium,
    color: COLORS.text,
    fontWeight: 'bold',
  },
  userName: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
})