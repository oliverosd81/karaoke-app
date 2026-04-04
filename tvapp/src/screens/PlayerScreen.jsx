import React, { useState, useEffect, useRef } from 'react'
import { View, Text, Image, FlatList, Animated } from 'react-native'
import { styles } from './PlayerScreen.styles'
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

