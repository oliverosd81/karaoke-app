import React, { useEffect, useRef } from 'react'
import { View, Text, StyleSheet, Animated } from 'react-native'
import { COLORS, FONTS } from '../utils/constants'

const StarDisplay = ({ rating }) => {
  const stars = []
  for (let i = 1; i <= 5; i++) {
    stars.push(
      <Text
        key={i}
        style={[
          styles.star,
          { color: i <= Math.round(rating) ? '#FFD700' : '#333' }
        ]}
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
      ]).start(() => onDone())
    }, 6000)

    return () => clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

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

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.75)',
    zIndex: 500,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 24,
    padding: 48,
    alignItems: 'center',
    gap: 12,
    minWidth: 400,
    borderWidth: 1,
    borderColor: 'rgba(255,215,0,0.3)',
  },
  finishedLabel: {
    fontSize: FONTS.small,
    color: COLORS.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 2,
  },
  singerName: {
    fontSize: FONTS.xlarge,
    color: COLORS.text,
    fontWeight: 'bold',
    textShadowColor: COLORS.neonPink,
    textShadowRadius: 15,
  },
  trackName: {
    fontSize: FONTS.large,
    color: COLORS.textSecondary,
    fontWeight: 'bold',
  },
  artistName: {
    fontSize: FONTS.medium,
    color: COLORS.textMuted,
  },
  divider: {
    width: '80%',
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.1)',
    marginVertical: 8,
  },
  starsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  star: {
    fontSize: 40,
  },
  avgStars: {
    fontSize: FONTS.xlarge,
    color: '#FFD700',
    fontWeight: 'bold',
  },
  voteCount: {
    fontSize: FONTS.small,
    color: COLORS.textMuted,
  },
  noVotes: {
    fontSize: FONTS.medium,
    color: COLORS.textMuted,
  },
  applauseRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 8,
  },
  applauseIcon: {
    fontSize: 28,
  },
  applauseCount: {
    fontSize: FONTS.medium,
    color: COLORS.textSecondary,
    fontWeight: 'bold',
  },
})