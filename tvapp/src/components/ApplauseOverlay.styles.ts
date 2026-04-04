import { StyleSheet, Dimensions } from 'react-native'

const { width: SCREEN_WIDTH } = Dimensions.get('window')

export const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 999,
  },
  emoji: {
    position: 'absolute',
    bottom: 60,
  },
  emojiText: {
    fontSize: 56,
  },
  celebrationEmoji: {
    position: 'absolute',
    top: SCREEN_WIDTH * 0.15,
  },
  celebrationText: {
    fontSize: 140,
  },
  sparkle: {
    position: 'absolute',
    width: 12,
    height: 12,
    borderRadius: 6,
  },
})
