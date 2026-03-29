import React, { useState, useEffect, useRef } from 'react'
import { View, Text, StyleSheet, Image, FlatList } from 'react-native'
import { COLORS, FONTS } from '../utils/constants'
import { getSocket } from '../services/socket'
import { getLyrics } from '../services/lyrics'
import ApplauseOverlay from '../components/ApplauseOverlay'
import NextUpBanner from '../components/NextUpBanner'

const LYRICS_OFFSET = 800 // adelantar 800ms

export default function PlayerScreen() {
  const [track, setTrack] = useState(null)
  const [lyrics, setLyrics] = useState([])
  const [currentLine, setCurrentLine] = useState(0)
  const [progress, setProgress] = useState(0)
  const flatListRef = useRef(null)
  const lyricsRef = useRef([])
  const progressRef = useRef(0)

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

  const renderLyricLine = ({ item, index }) => (
    <Text
      style={[
        styles.lyricLine,
        index === currentLine && styles.lyricActive,
        index === currentLine - 1 && styles.lyricPrev,
        index === currentLine + 1 && styles.lyricNext,
      ]}
    >
      {item.text}
    </Text>
  )

  if (!track) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyText}>Esperando canción...</Text>
      </View>
    )
  }

  const progressPercent = track ? (progress / track.duration_ms) * 100 : 0

  return (
    <View style={styles.container}>
      <View style={styles.sidebar}>
        {track.image && (
          <Image source={{ uri: track.image }} style={styles.albumArt} />
        )}
        <Text style={styles.trackName} numberOfLines={2}>{track.name}</Text>
        <Text style={styles.artistName} numberOfLines={1}>{track.artist}</Text>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${progressPercent}%` }]} />
        </View>
        <View style={styles.timeRow}>
          <Text style={styles.timeText}>{formatTime(progress)}</Text>
          <Text style={styles.timeText}>{formatTime(track.duration_ms)}</Text>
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
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    flexDirection: 'row',
    position: 'relative',
  },
  empty: {
    flex: 1,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    fontSize: FONTS.large,
    color: COLORS.textMuted,
  },
  sidebar: {
    width: 280,
    padding: 32,
    gap: 12,
    justifyContent: 'center',
    backgroundColor: COLORS.surface,
  },
  albumArt: {
    width: 216,
    height: 216,
    borderRadius: 12,
    marginBottom: 8,
  },
  trackName: {
    fontSize: FONTS.large,
    color: COLORS.text,
    fontWeight: 'bold',
  },
  artistName: {
    fontSize: FONTS.medium,
    color: COLORS.textSecondary,
  },
  progressBar: {
    height: 4,
    backgroundColor: COLORS.surfaceLight,
    borderRadius: 2,
    overflow: 'hidden',
    marginTop: 8,
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.primary,
    borderRadius: 2,
  },
  timeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  timeText: {
    fontSize: 12,
    color: COLORS.textMuted,
  },
  lyricsContainer: {
    flex: 1,
    paddingVertical: 48,
    paddingHorizontal: 48,
    justifyContent: 'center',
  },
  lyricLine: {
    fontSize: 28,
    color: COLORS.textMuted,
    textAlign: 'center',
    minHeight: 56,
    lineHeight: 40,
    marginBottom: 12,
    paddingHorizontal: 16,
  },
  lyricActive: {
    fontSize: 36,
    color: COLORS.text,
    fontWeight: 'bold',
    minHeight: 56,
    lineHeight: 44,
  },
  lyricPrev: {
    fontSize: 28,
    color: COLORS.textSecondary,
  },
  lyricNext: {
    fontSize: 28,
    color: COLORS.textSecondary,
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