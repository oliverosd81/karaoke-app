import React, { useState, useEffect, useRef } from 'react'
import { View, Animated } from 'react-native'
import { getSocket } from '../services/socket'
import { styles } from './CountdownOverlay.styles'

export default function CountdownOverlay() {
  const [currentCount, setCurrentCount] = useState(null)
  const scale = useRef(new Animated.Value(0)).current
  const opacity = useRef(new Animated.Value(0)).current
  const animationRef = useRef(null)

  useEffect(() => {
    const socket = getSocket()
    if (!socket) return

    socket.on('countdown', ({ count }) => {
      if (animationRef.current) {
        animationRef.current.stop()
      }

      scale.stopAnimation()
      opacity.stopAnimation()
      scale.setValue(0)
      opacity.setValue(0)

      setCurrentCount(count)

      animationRef.current = Animated.parallel([
        Animated.spring(scale, {
          toValue: 1,
          friction: 4,
          tension: 60,
          useNativeDriver: true,
        }),
        Animated.sequence([
          Animated.timing(opacity, {
            toValue: 1,
            duration: 100,
            useNativeDriver: true,
          }),
          Animated.delay(500),
          Animated.timing(opacity, {
            toValue: 0,
            duration: 300,
            useNativeDriver: true,
          }),
        ]),
      ])

      animationRef.current.start(({ finished }) => {
        if (finished) {
          animationRef.current = null
        }
      })
    })

    return () => {
      socket.off('countdown')
      if (animationRef.current) {
        animationRef.current.stop()
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  if (currentCount === null || currentCount <= 0) return null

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
        {currentCount}
      </Animated.Text>
    </View>
  )
}

