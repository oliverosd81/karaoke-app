import React, { useState, useEffect, useRef } from 'react'
import { View, Text, StyleSheet, Animated } from 'react-native'
import { COLORS, FONTS } from '../utils/constants'
import { getSocket } from '../services/socket'

export default function NextUpBanner() {
  const [nextItem, setNextItem] = useState(null)
  const slideY = useRef(new Animated.Value(100)).current
  const opacity = useRef(new Animated.Value(0)).current
  const glowPulse = useRef(new Animated.Value(0)).current
  const borderGlow = useRef(new Animated.Value(0)).current

  useEffect(() => {
    const glowAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(glowPulse, {
          toValue: 1,
          duration: 600,
          useNativeDriver: false,
        }),
        Animated.timing(glowPulse, {
          toValue: 0,
          duration: 600,
          useNativeDriver: false,
        }),
      ])
    )

    const borderAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(borderGlow, {
          toValue: 1,
          duration: 800,
          useNativeDriver: false,
        }),
        Animated.timing(borderGlow, {
          toValue: 0,
          duration: 800,
          useNativeDriver: false,
        }),
      ])
    )

    glowAnimation.start()
    borderAnimation.start()

    return () => {
      glowAnimation.stop()
      borderAnimation.stop()
    }
  }, [])

  useEffect(() => {
    const socket = getSocket()
    if (!socket) return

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
    }
  }, [])

  if (!nextItem) return null

  const shadowOpacity = glowPulse.interpolate({
    inputRange: [0, 1],
    outputRange: [0.4, 0.9],
  })

  const borderOpacity = borderGlow.interpolate({
    inputRange: [0, 1],
    outputRange: [0.5, 1],
  })

  return (
    <Animated.View
      style={[
        styles.container,
        {
          transform: [{ translateY: slideY }],
          opacity,
        },
      ]}
    >
      <Animated.View
        style={[
          styles.glowBackground,
          { opacity: shadowOpacity },
        ]}
      />
      <Animated.View
        style={[
          styles.neonBorder,
          { opacity: borderOpacity },
        ]}
      />
      <View style={styles.content}>
        <Text style={styles.label}>A continuación</Text>
        <View style={styles.infoRow}>
          <Text style={styles.micro}>🎤</Text>
          <View style={styles.info}>
            <Text style={styles.trackName} numberOfLines={1}>
              {nextItem.track.name}
            </Text>
            <Text style={styles.userName}>👤 {nextItem.name}</Text>
          </View>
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
    borderRadius: 20,
    minWidth: 300,
    maxWidth: 380,
    overflow: 'hidden',
    zIndex: 100,
  },
  glowBackground: {
    position: 'absolute',
    top: -10,
    left: -10,
    right: -10,
    bottom: -10,
    backgroundColor: COLORS.neonCyan,
    borderRadius: 25,
    shadowColor: COLORS.neonCyan,
    shadowOffset: { width: 0, height: 0 },
    shadowRadius: 20,
  },
  neonBorder: {
    position: 'absolute',
    top: -2,
    left: -2,
    right: -2,
    bottom: -2,
    borderWidth: 3,
    borderColor: COLORS.neonCyan,
    borderRadius: 22,
  },
  content: {
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    padding: 20,
    position: 'relative',
    zIndex: 1,
  },
  label: {
    fontSize: 11,
    color: COLORS.neonCyan,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    letterSpacing: 2,
    marginBottom: 10,
    textShadowColor: COLORS.neonCyan,
    textShadowRadius: 8,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  micro: {
    fontSize: 32,
    textShadowColor: COLORS.neonPink,
    textShadowRadius: 10,
  },
  info: {
    flex: 1,
  },
  trackName: {
    fontSize: FONTS.medium,
    color: COLORS.text,
    fontWeight: 'bold',
    textShadowColor: COLORS.text,
    textShadowRadius: 2,
  },
  userName: {
    fontSize: 13,
    color: COLORS.neonYellow,
    marginTop: 4,
    textShadowColor: COLORS.neonYellow,
    textShadowRadius: 6,
  },
})