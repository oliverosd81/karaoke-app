import React, { useState, useEffect, useRef } from 'react'
import { View, Text, StyleSheet, Image, FlatList, Animated } from 'react-native'
import { COLORS, FONTS } from '../utils/constants'
import { getSocket } from '../services/socket'
import { getLyrics } from '../services/lyrics'
import ApplauseOverlay from '../components/ApplauseOverlay'
import NextUpBanner from '../components/NextUpBanner'
import NeonBackground from '../components/NeonBackground'
import CountdownOverlay from '../components/CountdownOverlay'

const LYRICS_OFFSET = 800 // adelantar 800ms

export default function PlayerScreen() {
  const [track, setTrack] = useState(null)
  const [lyrics, setLyrics] = useState([])
  const [currentLine, setCurrentLine] = useState(0)
  const [progress, setProgress] = useState(0)
  const flatListRef = useRef(null)
  const lyricsRef = useRef([])
  const progressRef = useRef(0)

  const albumGlow = useRef(new Animated.Value(0)).current
  const progressGlow = useRef(new Animated.Value(0)).current

  useEffect(() => {
    const albumAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(albumGlow, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: false,
        }),
        Animated.timing(albumGlow, {
          toValue: 0,
          duration: 2000,
          useNativeDriver: false,
        }),
      ])
    )

    const progressAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(progressGlow, {
          toValue: 1,
          duration: 1500,
          useNativeDriver: false,
        }),
        Animated.timing(progressGlow, {
          toValue: 0,
          duration: 1500,
          useNativeDriver: false,
        }),
      ])
    )

    albumAnimation.start()
    progressAnimation.start()

    return () => {
      albumAnimation.stop()
      progressAnimation.stop()
    }
  }, [albumGlow, progressGlow])

  useEffect(() => {
    const socket = getSocket()
    if (!socket) return

    socket.on('track_update', async (newTrack) => {
      setTrack(newTrack)
      setProgress(newTrack.progress_ms)
      progressRef.current = newTrack.progress_ms
      const fetchedLyrics = await getLyrics(
        newTrack.name,
        newTrack.artist,
        newTrack.album,
        newTrack.duration_ms
      )
      lyricsRef.current = fetchedLyrics || []
      setLyrics(fetchedLyrics || [])
      setCurrentLine(0)
    })

    socket.on('progress_update', ({ progress_ms }) => {
      setProgress(progress_ms)
      progressRef.current = progress_ms
      updateCurrentLine(progress_ms)
    })

    const timer = setTimeout(() => {
      socket.emit('request_current_track')
    }, 300)

    return () => {
      clearTimeout(timer)
      socket.off('track_update')
      socket.off('progress_update')
    }
  }, [])

  const updateCurrentLine = (progress_ms) => {
    const lines = lyricsRef.current
    if (!lines.length) return
    const adjustedProgress = progress_ms + LYRICS_OFFSET
    let idx = 0
    for (let i = 0; i < lines.length; i++) {
      if (lines[i].time <= adjustedProgress) idx = i
      else break
    }
    setCurrentLine(idx)
    flatListRef.current?.scrollToIndex({
      index: idx,
      animated: true,
      viewPosition: 0.5,
    })
  }

  const formatTime = (ms) => {
    const s = Math.floor(ms / 1000)
    const m = Math.floor(s / 60)
    return `${m}:${String(s % 60).padStart(2, '0')}`
  }

  const albumShadowOpacity = albumGlow.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 0.8],
  })

  const progressShadowOpacity = progressGlow.interpolate({
    inputRange: [0, 1],
    outputRange: [0.4, 1],
  })

  const renderLyricLine = ({ item, index }) => {
    const isActive = index === currentLine
    const isPrev = index === currentLine - 1
    const isNext = index === currentLine + 1

    return (
      <Text
        style={[
          styles.lyricLine,
          isActive && styles.lyricActive,
          isPrev && styles.lyricPrev,
          isNext && styles.lyricNext,
        ]}
      >
        {item.text}
      </Text>
    )
  }

  if (!track) {
    return (
      <NeonBackground particleIntensity="low">
        <View style={styles.empty}>
          <Text style={styles.emptyText}>Esperando canción...</Text>
          <Text style={styles.emptySubtext}>La letra aparecerá aquí</Text>
        </View>
      </NeonBackground>
    )
  }

  const progressPercent = track ? (progress / track.duration_ms) * 100 : 0

  return (
    <NeonBackground particleIntensity="low">
      <View style={styles.container}>
        <View style={styles.sidebar}>
          <Animated.View
            style={[
              styles.albumContainer,
              {
                shadowOpacity: albumShadowOpacity,
              },
            ]}
          >
            {track.image && (
              <Image source={{ uri: track.image }} style={styles.albumArt} />
            )}
          </Animated.View>
          <Text style={styles.trackName} numberOfLines={2}>{track.name}</Text>
          <Text style={styles.artistName} numberOfLines={1}>{track.artist}</Text>

          <View style={styles.progressContainer}>
            <View style={styles.progressBar}>
              <Animated.View
                style={[
                  styles.progressFill,
                  { width: `${progressPercent}%` },
                ]}
              />
            </View>
            <View style={styles.timeRow}>
              <Text style={styles.timeText}>{formatTime(progress)}</Text>
              <Text style={styles.timeText}>{formatTime(track.duration_ms)}</Text>
            </View>
          </View>
        </View>

        <View style={styles.lyricsContainer}>
          {lyrics.length > 0 ? (
            <FlatList
              ref={flatListRef}
              data={lyrics}
              keyExtractor={(_, i) => String(i)}
              renderItem={renderLyricLine}
              scrollEnabled={false}
              showsVerticalScrollIndicator={false}
              onScrollToIndexFailed={(info) => {
                setTimeout(() => {
                  flatListRef.current?.scrollToIndex({
                    index: info.index,
                    animated: true,
                    viewPosition: 0.5,
                  })
                }, 200)
              }}
            />
          ) : (
            <View style={styles.noLyrics}>
              <Text style={styles.noLyricsText}>No hay letra disponible</Text>
            </View>
          )}
        </View>
        <ApplauseOverlay />
        <NextUpBanner />
        <CountdownOverlay />
      </View>
    </NeonBackground>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: 'row',
    position: 'relative',
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  emptyText: {
    fontSize: FONTS.xlarge,
    color: COLORS.text,
    fontWeight: 'bold',
    textShadowColor: COLORS.neonPink,
    textShadowRadius: 20,
  },
  emptySubtext: {
    fontSize: FONTS.medium,
    color: COLORS.textMuted,
  },
  sidebar: {
    width: 320,
    padding: 32,
    gap: 16,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(18, 18, 26, 0.8)',
    borderRightWidth: 1,
    borderRightColor: 'rgba(0, 245, 255, 0.2)',
  },
  albumContainer: {
    shadowColor: COLORS.neonPink,
    shadowOffset: { width: 0, height: 0 },
    shadowRadius: 30,
  },
  albumArt: {
    width: 220,
    height: 220,
    borderRadius: 16,
    borderWidth: 3,
    borderColor: COLORS.neonPink,
  },
  trackName: {
    fontSize: FONTS.large,
    color: COLORS.text,
    fontWeight: 'bold',
    textAlign: 'center',
    textShadowColor: COLORS.neonCyan,
    textShadowRadius: 10,
  },
  artistName: {
    fontSize: FONTS.medium,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  progressContainer: {
    width: '100%',
    gap: 8,
    marginTop: 8,
  },
  progressBar: {
    height: 6,
    backgroundColor: COLORS.surfaceLight,
    borderRadius: 3,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(0, 245, 255, 0.2)',
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.neonCyan,
    borderRadius: 3,
    shadowColor: COLORS.neonCyan,
    shadowOffset: { width: 0, height: 0 },
    shadowRadius: 6,
    shadowOpacity: 0.8,
  },
  timeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  timeText: {
    fontSize: 12,
    color: COLORS.textMuted,
  },
  lyricsContainer: {
    flex: 1,
    paddingVertical: 48,
    paddingHorizontal: 64,
    justifyContent: 'center',
  },
  lyricLine: {
    fontSize: 28,
    color: COLORS.textMuted,
    textAlign: 'center',
    minHeight: 56,
    lineHeight: 40,
    marginBottom: 16,
    paddingHorizontal: 16,
    opacity: 0.5,
  },
  lyricActive: {
    fontSize: 44,
    color: COLORS.text,
    fontWeight: 'bold',
    minHeight: 72,
    lineHeight: 56,
    opacity: 1,
    textShadowColor: COLORS.neonCyan,
    textShadowRadius: 25,
    textShadowOffset: { width: 0, height: 0 },
  },
  lyricPrev: {
    fontSize: 32,
    color: COLORS.textSecondary,
    opacity: 0.7,
  },
  lyricNext: {
    fontSize: 32,
    color: COLORS.textSecondary,
    opacity: 0.7,
  },
  noLyrics: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  noLyricsText: {
    fontSize: FONTS.large,
    color: COLORS.textMuted,
  },
})