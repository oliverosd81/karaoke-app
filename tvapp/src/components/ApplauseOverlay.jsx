import React, { useState, useEffect, useRef } from 'react'
import { View, Text, StyleSheet, Animated, Dimensions } from 'react-native'
import { COLORS } from '../utils/constants'
import { getSocket } from '../services/socket'

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window')

const CELEBRATION_EMOJIS = ['🎉', '🎊', '🥳', '🙌', '⭐', '🔥', '💥', '🎶', '🎤', '🏆']

const getRandomEmojis = () => {
  const shuffled = [...CELEBRATION_EMOJIS].sort(() => Math.random() - 0.5)
  return shuffled.slice(0, 3)
}

const POSITIONS = [
  SCREEN_WIDTH * 0.15,
  SCREEN_WIDTH * 0.5 - 40,
  SCREEN_WIDTH * 0.85 - 80,
]

const Sparkle = ({ id, startX, startY, color, onDone }) => {
  const progress = useRef(new Animated.Value(0)).current
  const duration = 1500 + Math.random() * 1000
  const endX = (Math.random() - 0.5) * 200
  const endY = -100 - Math.random() * 200

  useEffect(() => {
    Animated.timing(progress, {
      toValue: 1,
      duration,
      useNativeDriver: true,
    }).start(() => onDone(id))
  }, [])

  const translateY = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, endY],
  })

  const translateX = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, endX],
  })

  const scale = progress.interpolate({
    inputRange: [0, 0.2, 0.7, 1],
    outputRange: [0, 1, 1, 0],
  })

  const opacity = progress.interpolate({
    inputRange: [0, 0.1, 0.6, 1],
    outputRange: [0, 1, 1, 0],
  })

  const rotate = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  })

  return (
    <Animated.View
      style={[
        styles.sparkle,
        {
          left: startX,
          top: startY,
          backgroundColor: color,
          transform: [{ translateY }, { translateX }, { scale }, { rotate }],
          opacity,
        },
      ]}
    />
  )
}

const CelebrationEmoji = ({ emoji, positionX, delay, onDone, id }) => {
  const scale = useRef(new Animated.Value(0)).current
  const opacity = useRef(new Animated.Value(0)).current

  useEffect(() => {
    Animated.sequence([
      Animated.delay(delay),
      Animated.parallel([
        Animated.spring(scale, {
          toValue: 1,
          friction: 4,
          tension: 80,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 1,
          duration: 150,
          useNativeDriver: true,
        }),
      ]),
      Animated.delay(800),
      Animated.parallel([
        Animated.timing(scale, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
      ]),
    ]).start(() => onDone(id))
  }, [])

  return (
    <Animated.View
      style={[
        styles.celebrationEmoji,
        {
          left: positionX,
          transform: [{ scale }],
          opacity,
        },
      ]}
    >
      <Text style={styles.celebrationText}>{emoji}</Text>
    </Animated.View>
  )
}

const ApplauseEmoji = ({ id, startX, onDone }) => {
  const progress = useRef(new Animated.Value(0)).current
  const duration = 2500 + Math.random() * 800

  useEffect(() => {
    Animated.timing(progress, {
      toValue: 1,
      duration,
      useNativeDriver: true,
    }).start(() => onDone(id))
  }, [])

  const translateY = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -SCREEN_HEIGHT * 0.7],
  })

  const translateX = progress.interpolate({
    inputRange: [0, 0.25, 0.5, 0.75, 1],
    outputRange: [0, 20, 0, -20, 0],
  })

  const opacity = progress.interpolate({
    inputRange: [0, 0.05, 0.5, 1],
    outputRange: [0, 1, 1, 0],
  })

  const scale = progress.interpolate({
    inputRange: [0, 0.08, 0.15, 1],
    outputRange: [0.5, 1.4, 1, 1],
  })

  return (
    <Animated.View
      style={[
        styles.emoji,
        {
          left: startX,
          transform: [{ translateY }, { translateX }, { scale }],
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
  const [celebrations, setCelebrations] = useState([])
  const [sparkles, setSparkles] = useState([])
  const userApplauseCount = useRef({})
  const userApplauseTimer = useRef({})

  useEffect(() => {
    const socket = getSocket()
    if (!socket) return

    socket.on('applause_received', ({ name }) => {
      userApplauseCount.current[name] = (userApplauseCount.current[name] || 0) + 1

      if (userApplauseTimer.current[name]) {
        clearTimeout(userApplauseTimer.current[name])
      }
      userApplauseTimer.current[name] = setTimeout(() => {
        userApplauseCount.current[name] = 0
      }, 2000)

      const sparkleCount = 3 + Math.floor(Math.random() * 4)
      for (let i = 0; i < sparkleCount; i++) {
        const sparkleId = Date.now() + Math.random()
        const startX = 50 + Math.random() * (SCREEN_WIDTH - 100)
        const startY = SCREEN_HEIGHT - 100
        const colors = [COLORS.primary, COLORS.accent, COLORS.accentLight, '#FFE66D', '#FF6B6B']
        const color = colors[Math.floor(Math.random() * colors.length)]
        setSparkles(prev => [...prev, { id: sparkleId, startX, startY, color }])
      }

      if (userApplauseCount.current[name] >= 5) {
        userApplauseCount.current[name] = 0
        const emojisToShow = getRandomEmojis()
        const newCelebrations = emojisToShow.map((emoji, i) => ({
          id: Date.now() + i + Math.random(),
          emoji,
          positionX: POSITIONS[i],
          delay: i * 120,
        }))
        setCelebrations(prev => [...prev, ...newCelebrations])
      } else {
        const id = Date.now() + Math.random()
        const startX = 40 + Math.random() * (SCREEN_WIDTH - 100)
        setEmojis(prev => [...prev, { id, startX }])
      }
    })

    return () => socket.off('applause_received')
  }, [])

  const handleEmojiDone = (id) => setEmojis(prev => prev.filter(e => e.id !== id))
  const handleCelebrationDone = (id) => setCelebrations(prev => prev.filter(c => c.id !== id))
  const handleSparkleDone = (id) => setSparkles(prev => prev.filter(s => s.id !== id))

  return (
    <View style={styles.container} pointerEvents="none">
      {sparkles.map(sparkle => (
        <Sparkle
          key={sparkle.id}
          id={sparkle.id}
          startX={sparkle.startX}
          startY={sparkle.startY}
          color={sparkle.color}
          onDone={handleSparkleDone}
        />
      ))}
      {emojis.map(emoji => (
        <ApplauseEmoji
          key={emoji.id}
          id={emoji.id}
          startX={emoji.startX}
          onDone={handleEmojiDone}
        />
      ))}
      {celebrations.map(c => (
        <CelebrationEmoji
          key={c.id}
          id={c.id}
          emoji={c.emoji}
          positionX={c.positionX}
          delay={c.delay}
          onDone={handleCelebrationDone}
        />
      ))}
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
    zIndex: 999,
  },
  emoji: {
    position: 'absolute',
    bottom: 60,
  },
  emojiText: {
    fontSize: 56,
  },
  celebrationEmoji: {
    position: 'absolute',
    top: SCREEN_WIDTH * 0.15,
  },
  celebrationText: {
    fontSize: 140,
  },
  sparkle: {
    position: 'absolute',
    width: 12,
    height: 12,
    borderRadius: 6,
  },
})