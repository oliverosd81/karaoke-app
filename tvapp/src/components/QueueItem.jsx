import React, { memo, useState } from 'react'
import { View, Text, Image, TouchableOpacity } from 'react-native'
import { styles } from './QueueItem.styles'

const QueueItem = memo(({ item, index, onPlay, isFirst }) => {
  const [focused, setFocused] = useState(false)

  return (
    <TouchableOpacity
      style={[styles.queueItem, focused && styles.queueItemFocused]}
      onPress={() => onPlay(item.track, item.name)}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      activeOpacity={0.85}
      hasTVPreferredFocus={isFirst}
    >
      <View style={[styles.queueIndexNeon, focused && styles.queueIndexNeonFocused]}>
        <Text style={[styles.queueIndexText, focused && styles.queueIndexTextFocused]}>
          #{index + 1}
        </Text>
      </View>

      {item.track.image && (
        <Image source={{ uri: item.track.image }} style={styles.albumArt} />
      )}

      <View style={styles.queueInfo}>
        <Text style={styles.queueTrack} numberOfLines={1}>{item.track.name}</Text>
        <Text style={styles.queueArtist} numberOfLines={1}>{item.track.artist}</Text>
        <Text style={styles.queueUser}>🎤 {item.name}</Text>
      </View>

      {focused ? (
        <View style={styles.playHint}>
          <Text style={styles.playHintText}>▶ OK</Text>
        </View>
      ) : (
        <View style={styles.playButton}>
          <Text style={styles.playButtonText}>▶</Text>
        </View>
      )}
    </TouchableOpacity>
  )
}, (prevProps, nextProps) => {
  return (
    prevProps.item.track.id === nextProps.item.track.id &&
    prevProps.item.name === nextProps.item.name &&
    prevProps.index === nextProps.index &&
    prevProps.isFirst === nextProps.isFirst
  )
})

export default QueueItem
