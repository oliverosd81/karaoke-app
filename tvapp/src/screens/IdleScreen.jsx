import React, { useState, useEffect, useRef } from 'react'
import { View, Text, StyleSheet, FlatList, Image, TouchableOpacity, Animated } from 'react-native'
import QRCode from 'react-native-qrcode-svg'
import { COLORS, FONTS } from '../utils/constants'
import { getDevices, playTrack } from '../services/spotify'
import { getSocket } from '../services/socket'
import ApplauseOverlay from '../components/ApplauseOverlay'
import NextUpBanner from '../components/NextUpBanner'
import NeonBackground from '../components/NeonBackground'
import CountdownOverlay from '../components/CountdownOverlay'

const WEB_URL = 'http://192.168.0.23:5173'

export default function IdleScreen() {
  const [devices, setDevices] = useState([])
  const [queue, setQueue] = useState([])
  const [activeDeviceId, setActiveDeviceId] = useState(null)

  const titleGlow = useRef(new Animated.Value(0)).current
  const qrGlow = useRef(new Animated.Value(0)).current

  useEffect(() => {
    const fetchDevices = async () => {
      try {
        const data = await getDevices()
        setDevices(data.devices || [])
        const active = data.devices?.find(d => d.is_active) || data.devices?.[0]
        if (active) setActiveDeviceId(active.id)
      } catch (err) {
        console.log('Error devices:', err.message)
      }
    }
    fetchDevices()

    const socket = getSocket()
    if (socket) {
      socket.on('queue_updated', ({ queue }) => setQueue(queue))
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
  }, [])

  const handlePlay = async (track, userName) => {
  try {
    const socket = getSocket()
    socket.emit('play_with_countdown', { track, userName })
  } catch (err) {
    console.log('Error play:', err.message)
  }
}

  const titleShadowOpacity = titleGlow.interpolate({
    inputRange: [0, 1],
    outputRange: [0.5, 1],
  })

  const qrBorderOpacity = qrGlow.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 0.8],
  })

  const renderQueueItem = ({ item, index }) => (
    <View style={styles.queueItem}>
      <View style={styles.queueIndexNeon}>
        <Text style={styles.queueIndexText}>#{index + 1}</Text>
      </View>
      {item.track.image && (
        <Image
          source={{ uri: item.track.image }}
          style={styles.albumArt}
        />
      )}
      <View style={styles.queueInfo}>
        <Text style={styles.queueTrack} numberOfLines={1}>{item.track.name}</Text>
        <Text style={styles.queueArtist} numberOfLines={1}>{item.track.artist}</Text>
        <Text style={styles.queueUser}>🎤 {item.name}</Text>
      </View>
      <TouchableOpacity
        style={styles.playButton}
        onPress={() => handlePlay(item.track, item.name)}
      >
        <Text style={styles.playButtonText}>▶</Text>
      </TouchableOpacity>
    </View>
  )

  return (
    <NeonBackground particleIntensity="medium">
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
                keyExtractor={(_, i) => String(i)}
                renderItem={renderQueueItem}
                scrollEnabled={true}
                showsVerticalScrollIndicator={false}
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
  queueItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 12,
    marginBottom: 8,
    gap: 12,
    borderWidth: 1,
    borderColor: 'rgba(0, 245, 255, 0.15)',
    shadowColor: COLORS.neonCyan,
    shadowOffset: { width: 0, height: 0 },
    shadowRadius: 8,
    shadowOpacity: 0.1,
  },
  queueIndexNeon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(191, 90, 242, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.neonPurple,
  },
  queueIndexText: {
    fontSize: FONTS.small,
    color: COLORS.neonPurple,
    fontWeight: 'bold',
  },
  albumArt: {
    width: 56,
    height: 56,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: 'rgba(255, 45, 85, 0.3)',
  },
  queueInfo: {
    flex: 1,
    gap: 2,
  },
  queueTrack: {
    fontSize: FONTS.medium,
    color: COLORS.text,
    fontWeight: 'bold',
  },
  queueArtist: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  queueUser: {
    fontSize: 12,
    color: COLORS.primary,
  },
  playButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.neonPink,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.neonPink,
    shadowOffset: { width: 0, height: 0 },
    shadowRadius: 10,
    shadowOpacity: 0.5,
  },
  playButtonText: {
    color: COLORS.text,
    fontSize: 18,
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