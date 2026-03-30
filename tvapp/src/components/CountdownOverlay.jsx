import React, { useState, useEffect, useRef } from 'react'
import { View, Text, StyleSheet, Animated } from 'react-native'
import { COLORS } from '../utils/constants'
import { getSocket } from '../services/socket'

export default function CountdownOverlay() {
  const [count, setCount] = useState(null)
  const scale = useRef(new Animated.Value(0)).current
  const opacity = useRef(new Animated.Value(0)).current

  useEffect(() => {
    const socket = getSocket()
    if (!socket) return

    socket.on('countdown', ({ count }) => {
      setCount(count)
      scale.setValue(0)
      opacity.setValue(1)

      Animated.parallel([
        Animated.spring(scale, {
          toValue: 1,
          friction: 4,
          tension: 60,
          useNativeDriver: true,
        }),
        Animated.sequence([
          Animated.delay(600),
          Animated.timing(opacity, {
            toValue: 0,
            duration: 400,
            useNativeDriver: true,
          }),
        ]),
      ]).start()
    })

    return () => socket.off('countdown')
  }, [])

  if (count === null || count <= 0) return null

  return (
    <View style={styles.container} pointerEvents="none">
      <Animated.Text
        style={[
          styles.number,
          {
            transform: [{ scale }],
            opacity,
          },
        ]}
      >
        {count}
      </Animated.Text>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 998,
  },
  number: {
    fontSize: 200,
    fontWeight: 'bold',
    color: COLORS.text,
    textShadowColor: COLORS.neonPink,
    textShadowRadius: 40,
  },
})