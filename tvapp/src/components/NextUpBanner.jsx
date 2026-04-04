import React, { useState, useEffect, useRef } from 'react'
import { View, Text, Animated } from 'react-native'
import { getSocket } from '../services/socket'
import { styles } from './NextUpBanner.styles'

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

