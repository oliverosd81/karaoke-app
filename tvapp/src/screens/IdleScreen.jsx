import React, { useState, useEffect, useRef, useCallback } from 'react'
import { View, Text, StyleSheet, FlatList, Animated } from 'react-native'
import QRCode from 'react-native-qrcode-svg'
import { COLORS, FONTS } from '../utils/constants'
import { getDevices } from '../services/spotify'
import { getSocket } from '../services/socket'
import ApplauseOverlay from '../components/ApplauseOverlay'
import NextUpBanner from '../components/NextUpBanner'
import NeonBackground from '../components/NeonBackground'
import QueueItem from '../components/QueueItem'
import CountdownOverlay from '../components/CountdownOverlay'

const WEB_URL = 'http://192.168.0.23:5173'

export default function IdleScreen() {
  const [devices, setDevices] = useState([])
  const [queue, setQueue] = useState([])
  const titleGlow = useRef(new Animated.Value(0)).current
  const qrGlow = useRef(new Animated.Value(0)).current

  useEffect(() => {
    const fetchDevices = async () => {
      try {
        const data = await getDevices()
        setDevices(data.devices || [])
      } catch (err) {
        console.log('Error devices:', err.message)
      }
    }
    fetchDevices()

    const socket = getSocket()
    if (socket) {
      socket.on('queue_updated', ({ queue: updatedQueue }) => setQueue(updatedQueue))
    }
    return () => socket?.off('queue_updated')
  }, [])

  useEffect(() => {
    const glowAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(titleGlow, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: false,
        }),
        Animated.timing(titleGlow, {
          toValue: 0,
          duration: 2000,
          useNativeDriver: false,
        }),
      ])
    )

    const qrAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(qrGlow, {
          toValue: 1,
          duration: 1500,
          useNativeDriver: false,
        }),
        Animated.timing(qrGlow, {
          toValue: 0,
          duration: 1500,
          useNativeDriver: false,
        }),
      ])
    )

    glowAnimation.start()
    qrAnimation.start()

    return () => {
      glowAnimation.stop()
      qrAnimation.stop()
    }
  }, [titleGlow, qrGlow])

  const handlePlay = useCallback((track, userName) => {
    const socket = getSocket()
    socket.emit('play_with_countdown', { track, userName })
  }, [])

  const renderQueueItem = useCallback(({ item, index }) => (
    <QueueItem
      item={item}
      index={index}
      onPlay={handlePlay}
    />
  ), [handlePlay])

  const titleShadowOpacity = titleGlow.interpolate({
    inputRange: [0, 1],
    outputRange: [0.5, 1],
  })

  const qrBorderOpacity = qrGlow.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 0.8],
  })

  return (
    <NeonBackground>
      <View style={styles.container}>
        <View style={styles.left}>
          <Animated.Text
            style={[
              styles.title,
              {
                textShadowOpacity: titleShadowOpacity,
              },
            ]}
          >
            🎤 Karaoke onFire
          </Animated.Text>
          <Text style={styles.subtitle}>
            {devices.length > 0
              ? `✅ ${devices.length} dispositivo(s) Spotify activo(s)`
              : 'Abre Spotify en cualquier dispositivo'}
          </Text>
          {queue.length > 0 ? (
            <View style={styles.queueContainer}>
              <Text style={styles.queueTitle}>Cola de canciones</Text>
              <FlatList
                data={queue}
                keyExtractor={(item, i) => `${item.name}-${item.track.id}-${i}`}
                renderItem={renderQueueItem}
                scrollEnabled={true}
                showsVerticalScrollIndicator={false}
                removeClippedSubviews={true}
                maxToRenderPerBatch={5}
                windowSize={5}
                initialNumToRender={5}
                getItemLayout={(_, index) => ({
                  length: 88,
                  offset: 88 * index,
                  index,
                })}
              />
            </View>
          ) : (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyQueue}>
                Escanea el QR para añadir canciones
              </Text>
            </View>
          )}
        </View>
        <View style={styles.right}>
          <Animated.View
            style={[
              styles.qrContainer,
              {
                borderColor: COLORS.neonCyan,
                shadowOpacity: qrBorderOpacity,
              },
            ]}
          >
            <QRCode
              value={WEB_URL}
              size={200}
              backgroundColor={COLORS.surface}
              color={COLORS.text}
            />
            <Text style={styles.qrLabel}>{WEB_URL}</Text>
          </Animated.View>
          <Text style={styles.qrHint}>Escanea para unirte</Text>
        </View>
        <ApplauseOverlay />
        <CountdownOverlay />
        <NextUpBanner />
      </View>
    </NeonBackground>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 60,
    paddingVertical: 40,
    position: 'relative',
  },
  left: {
    flex: 1,
    marginRight: 40,
    gap: 20,
  },
  right: {
    alignItems: 'center',
    gap: 12,
  },
  title: {
    fontSize: FONTS.xxlarge,
    color: COLORS.text,
    fontWeight: 'bold',
    textShadowColor: COLORS.neonPink,
    textShadowRadius: 25,
  },
  subtitle: {
    fontSize: FONTS.medium,
    color: COLORS.primary,
    textShadowColor: COLORS.primary,
    textShadowRadius: 8,
  },
  queueContainer: {
    gap: 12,
    maxHeight: 400,
  },
  queueTitle: {
    fontSize: FONTS.large,
    color: COLORS.text,
    fontWeight: 'bold',
    textShadowColor: COLORS.neonCyan,
    textShadowRadius: 10,
  },
  emptyContainer: {
    paddingVertical: 40,
  },
  emptyQueue: {
    fontSize: FONTS.medium,
    color: COLORS.textMuted,
    textAlign: 'center',
  },
  qrContainer: {
    alignItems: 'center',
    gap: 12,
    padding: 24,
    backgroundColor: COLORS.surface,
    borderRadius: 20,
    borderWidth: 2,
    shadowColor: COLORS.neonCyan,
    shadowOffset: { width: 0, height: 0 },
    shadowRadius: 20,
  },
  qrLabel: {
    fontSize: 12,
    color: COLORS.textMuted,
  },
  qrHint: {
    fontSize: FONTS.small,
    color: COLORS.neonCyan,
    fontWeight: 'bold',
    textShadowColor: COLORS.neonCyan,
    textShadowRadius: 8,
  },
})