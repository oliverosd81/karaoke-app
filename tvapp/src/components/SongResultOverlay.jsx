import React, { useEffect, useRef } from 'react'
import { View, Text, Animated } from 'react-native'
import { styles } from './SongResultOverlay.styles'

const starActiveStyle = { color: '#FFD700' }
const starInactiveStyle = { color: '#333' }

const StarDisplay = ({ rating }) => {
  const stars = []
  for (let i = 1; i <= 5; i++) {
    stars.push(
      <Text
        key={i}
        style={[styles.star, i <= Math.round(rating) ? starActiveStyle : starInactiveStyle]}
      >
        ★
      </Text>
    )
  }
  return <View style={styles.starsRow}>{stars}</View>
}

export default function SongResultOverlay({ song, onDone }) {
  const scale = useRef(new Animated.Value(0)).current
  const opacity = useRef(new Animated.Value(0)).current
  const onDoneRef = useRef(onDone)
  useEffect(() => { onDoneRef.current = onDone })

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scale, {
        toValue: 1,
        friction: 6,
        tension: 50,
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start()

    const timer = setTimeout(() => {
      Animated.parallel([
        Animated.timing(scale, {
          toValue: 0,
          duration: 400,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0,
          duration: 400,
          useNativeDriver: true,
        }),
      ]).start(() => onDoneRef.current())
    }, 6000)

    return () => clearTimeout(timer)
  }, [opacity, scale])

  return (
    <View style={styles.overlay} pointerEvents="none">
      <Animated.View
        style={[
          styles.card,
          { transform: [{ scale }], opacity }
        ]}
      >
        <Text style={styles.finishedLabel}>Canción finalizada</Text>
        <Text style={styles.singerName}>🎤 {song.singerName}</Text>
        <Text style={styles.trackName} numberOfLines={1}>{song.trackName}</Text>
        <Text style={styles.artistName} numberOfLines={1}>{song.artist}</Text>

        <View style={styles.divider} />

        {song.totalVotes > 0 ? (
          <>
            <StarDisplay rating={song.avgStars} />
            <Text style={styles.avgStars}>{song.avgStars.toFixed(1)} / 5.0</Text>
            <Text style={styles.voteCount}>{song.totalVotes} {song.totalVotes === 1 ? 'voto' : 'votos'}</Text>
          </>
        ) : (
          <Text style={styles.noVotes}>Sin votos esta vez</Text>
        )}

        <View style={styles.applauseRow}>
          <Text style={styles.applauseIcon}>👏</Text>
          <Text style={styles.applauseCount}>{song.applauseCount} aplausos</Text>
        </View>
      </Animated.View>
    </View>
  )
}

