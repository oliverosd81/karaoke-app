import React, { useState, useEffect } from 'react'
import { View, Text, StyleSheet, FlatList, Image, TouchableOpacity } from 'react-native'
import QRCode from 'react-native-qrcode-svg'
import { COLORS, FONTS } from '../utils/constants'
import { getDevices, playTrack } from '../services/spotify'
import { getSocket } from '../services/socket'
import ApplauseOverlay from '../components/ApplauseOverlay'
import NextUpBanner from '../components/NextUpBanner'

const WEB_URL = 'http://192.168.0.23:5173'

export default function IdleScreen() {
  const [devices, setDevices] = useState([])
  const [queue, setQueue] = useState([])
  const [activeDeviceId, setActiveDeviceId] = useState(null)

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

  const handlePlay = async (track) => {
    try {
      await playTrack(track.uri, activeDeviceId)
    } catch (err) {
      console.log('Error play:', err.message)
    }
  }

  return (
    <View style={styles.container}>
      <View style={styles.left}>
        <Text style={styles.title}>🎤 Karaoke onFire</Text>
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
              renderItem={({ item, index }) => (
                <View style={styles.queueItem}>
                  {item.track.image && (
                    <Image
                      source={{ uri: item.track.image }}
                      style={styles.albumArt}
                    />
                  )}
                  <View style={styles.queueInfo}>
                    <Text style={styles.queueTrack}>{item.track.name}</Text>
                    <Text style={styles.queueArtist}>{item.track.artist}</Text>
                    <Text style={styles.queueUser}>👤 {item.name}</Text>
                  </View>
                  <TouchableOpacity
                    style={styles.playButton}
                    onPress={() => handlePlay(item.track)}
                  >
                    <Text style={styles.playButtonText}>▶</Text>
                  </TouchableOpacity>
                  <Text style={styles.queueIndex}>#{index + 1}</Text>
                </View>
              )}
            />
          </View>
        ) : (
          <Text style={styles.emptyQueue}>
            Escanea el QR para añadir canciones
          </Text>
        )}
      </View>
      <View style={styles.qrContainer}>
        <QRCode
          value={WEB_URL}
          size={180}
          backgroundColor="white"
          color="black"
        />
        <Text style={styles.qrLabel}>{WEB_URL}</Text>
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
  title: {
    fontSize: FONTS.xxlarge,
    color: COLORS.text,
    fontWeight: 'bold',
  },
  subtitle: {
    fontSize: FONTS.medium,
    color: COLORS.primary,
  },
  queueContainer: {
    gap: 12,
  },
  queueTitle: {
    fontSize: FONTS.large,
    color: COLORS.text,
    fontWeight: 'bold',
  },
  queueItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
    gap: 12,
  },
  albumArt: {
    width: 56,
    height: 56,
    borderRadius: 8,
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
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playButtonText: {
    color: COLORS.text,
    fontSize: 18,
  },
  queueIndex: {
    fontSize: FONTS.large,
    color: COLORS.textMuted,
    fontWeight: 'bold',
  },
  emptyQueue: {
    fontSize: FONTS.medium,
    color: COLORS.textMuted,
  },
  qrContainer: {
    alignItems: 'center',
    gap: 12,
    padding: 20,
    backgroundColor: COLORS.surface,
    borderRadius: 16,
  },
  qrLabel: {
    fontSize: 12,
    color: COLORS.textMuted,
  },
})