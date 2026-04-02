import React, { useEffect, useRef } from 'react'
import { View, Text, StyleSheet, FlatList, Animated } from 'react-native'
import { COLORS, FONTS } from '../utils/constants'
import NeonBackground from '../components/NeonBackground'

const MEDALS = ['🥇', '🥈', '🥉']

const RankingItem = ({ item, index }) => {
  const slideX = useRef(new Animated.Value(-100)).current
  const opacity = useRef(new Animated.Value(0)).current

  useEffect(() => {
    Animated.parallel([
      Animated.timing(slideX, {
        toValue: 0,
        duration: 400,
        delay: index * 150,
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 1,
        duration: 400,
        delay: index * 150,
        useNativeDriver: true,
      }),
    ]).start()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const isTop3 = index < 3

  return (
    <Animated.View
      style={[
        styles.rankingItem,
        isTop3 && styles.rankingItemTop,
        { transform: [{ translateX: slideX }], opacity }
      ]}
    >
      <Text style={styles.medal}>
        {MEDALS[index] || `#${index + 1}`}
      </Text>

      <View style={styles.singerInfo}>
        <Text style={styles.singerName}>{item.singerName}</Text>
        <Text style={styles.songCount}>
          {item.songCount} {item.songCount === 1 ? 'canción' : 'canciones'}
        </Text>
        {item.songs.map((song, i) => (
          <Text key={i} style={styles.songDetail} numberOfLines={1}>
            • {song.trackName} — ⭐{song.avgStars > 0 ? song.avgStars.toFixed(1) : 'Sin votos'} · 👏{song.applauseCount}
          </Text>
        ))}
      </View>

      <View style={styles.statsContainer}>
        <View style={styles.statBox}>
          <Text style={styles.statValue}>
            {item.avgStars > 0 ? item.avgStars.toFixed(1) : '-'}
          </Text>
          <Text style={styles.statLabel}>⭐ Media</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statValue}>{item.totalApplause}</Text>
          <Text style={styles.statLabel}>👏 Aplausos</Text>
        </View>
        <View style={[styles.statBox, styles.scoreBox]}>
          <Text style={styles.scoreValue}>{item.score}</Text>
          <Text style={styles.statLabel}>Puntos</Text>
        </View>
      </View>
    </Animated.View>
  )
}

export default function RankingScreen({ ranking, onClose }) {
  const titleOpacity = useRef(new Animated.Value(0)).current

  useEffect(() => {
    Animated.timing(titleOpacity, {
      toValue: 1,
      duration: 600,
      useNativeDriver: true,
    }).start()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <NeonBackground>
      <View style={styles.container}>
        <Animated.Text style={[styles.title, { opacity: titleOpacity }]}>
          🏆 Ranking de la noche
        </Animated.Text>

        {ranking.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>Aún no hay puntuaciones</Text>
          </View>
        ) : (
          <FlatList
            data={ranking}
            keyExtractor={(item) => item.singerName}
            renderItem={({ item, index }) => (
              <RankingItem item={item} index={index} />
            )}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.list}
          />
        )}

        <Text style={styles.closeHint}>Pulsa MENÚ para cerrar</Text>
      </View>
    </NeonBackground>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 80,
    paddingVertical: 40,
    gap: 24,
  },
  title: {
    fontSize: FONTS.xxlarge,
    color: COLORS.text,
    fontWeight: 'bold',
    textAlign: 'center',
    textShadowColor: '#FFD700',
    textShadowRadius: 20,
  },
  list: {
    gap: 12,
    paddingBottom: 20,
  },
  rankingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 20,
    gap: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  rankingItemTop: {
    borderColor: 'rgba(255,215,0,0.3)',
    backgroundColor: 'rgba(255,215,0,0.05)',
  },
  medal: {
    fontSize: 40,
    width: 56,
    textAlign: 'center',
  },
  singerInfo: {
    flex: 1,
    gap: 4,
  },
  singerName: {
    fontSize: FONTS.large,
    color: COLORS.text,
    fontWeight: 'bold',
  },
  songCount: {
    fontSize: FONTS.small,
    color: COLORS.textMuted,
  },
  songDetail: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  statsContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  statBox: {
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 12,
    padding: 12,
    minWidth: 70,
  },
  statValue: {
    fontSize: FONTS.large,
    color: COLORS.text,
    fontWeight: 'bold',
  },
  statLabel: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  scoreBox: {
    backgroundColor: 'rgba(255,215,0,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255,215,0,0.3)',
  },
  scoreValue: {
    fontSize: FONTS.large,
    color: '#FFD700',
    fontWeight: 'bold',
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    fontSize: FONTS.large,
    color: COLORS.textMuted,
  },
  closeHint: {
    fontSize: FONTS.small,
    color: COLORS.textMuted,
    textAlign: 'center',
  },
})