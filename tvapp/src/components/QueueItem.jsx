import React, { memo } from 'react'
import { View, Text, Image, TouchableOpacity } from 'react-native'
import { styles } from './QueueItem.styles'

const QueueItem = memo(({ item, index, onPlay }) => {
  return (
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
        <Text style={styles.queueTrack} numberOfLines={1}>
          {item.track.name}
        </Text>
        <Text style={styles.queueArtist} numberOfLines={1}>
          {item.track.artist}
        </Text>
        <Text style={styles.queueUser}>🎤 {item.name}</Text>
      </View>
      <TouchableOpacity
        style={styles.playButton}
        onPress={() => onPlay(item.track, item.name)}
      >
        <Text style={styles.playButtonText}>▶</Text>
      </TouchableOpacity>
    </View>
  )
}, (prevProps, nextProps) => {
  return (
    prevProps.item.track.id === nextProps.item.track.id &&
    prevProps.item.name === nextProps.item.name &&
    prevProps.index === nextProps.index
  )
})

export default QueueItem

