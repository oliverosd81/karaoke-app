import React, { useState, useEffect, useRef } from 'react'
import { View, Text, StyleSheet, Animated } from 'react-native'
import { getSocket } from '../services/socket'

const ApplauseEmoji = ({ id, onDone }) => {
  const translateY = useRef(new Animated.Value(0)).current
  const translateX = useRef(new Animated.Value(0)).current
  const opacity = useRef(new Animated.Value(1)).current
  const scale = useRef(new Animated.Value(0.5)).current

  const randomX = (Math.random() - 0.5) * 300

  useEffect(() => {
    Animated.parallel([
      Animated.timing(translateY, {
        toValue: -400,
        duration: 2000,
        useNativeDriver: true,
      }),
      Animated.timing(translateX, {
        toValue: randomX,
        duration: 2000,
        useNativeDriver: true,
      }),
      Animated.sequence([
        Animated.spring(scale, {
          toValue: 1.2,
          useNativeDriver: true,
        }),
        Animated.timing(scale, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
      ]),
      Animated.sequence([
        Animated.delay(1000),
        Animated.timing(opacity, {
          toValue: 0,
          duration: 1000,
          useNativeDriver: true,
        }),
      ]),
    ]).start(() => onDone(id))
  }, [])

  return (
    <Animated.View
      style={[
        styles.emoji,
        {
          transform: [
            { translateY },
            { translateX },
            { scale },
          ],
          opacity,
        },
      ]}
    >
      <Text style={styles.emojiText}>👏</Text>
    </Animated.View>
  )
}

export default function ApplauseOverlay() {
  const [emojis, setEmojis] = useState([])

  useEffect(() => {
    const socket = getSocket()
    if (!socket) return

    socket.on('applause_received', ({ name }) => {
      const id = Date.now() + Math.random()
      setEmojis(prev => [...prev, { id, name }])
    })

    return () => socket.off('applause_received')
  }, [])

  const handleDone = (id) => {
    setEmojis(prev => prev.filter(e => e.id !== id))
  }

  return (
    <View style={styles.container} pointerEvents="none">
      {emojis.map(emoji => (
        <ApplauseEmoji
          key={emoji.id}
          id={emoji.id}
          onDone={handleDone}
        />
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 80,
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 999,
  },
  emoji: {
    position: 'absolute',
    bottom: 0,
  },
  emojiText: {
    fontSize: 48,
  },
})