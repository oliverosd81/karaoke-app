import { StyleSheet } from 'react-native'
import { COLORS, FONTS } from '../utils/constants'

export const styles = StyleSheet.create({
  queueItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surfaceContainerHigh,
    borderRadius: 16,
    padding: 12,
    marginBottom: 8,
    gap: 12,
    borderWidth: 1,
    borderColor: 'rgba(0, 251, 251, 0.15)',
  },
  queueItemFocused: {
    backgroundColor: COLORS.surfaceContainerHighest,
    borderColor: COLORS.neonCyan,
    borderWidth: 2,
    shadowColor: COLORS.neonCyan,
    shadowOffset: { width: 0, height: 0 },
    shadowRadius: 18,
    shadowOpacity: 0.6,
    transform: [{ scale: 1.015 }],
  },
  queueIndexNeon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 124, 245, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.neonPink,
  },
  queueIndexNeonFocused: {
    backgroundColor: 'rgba(0, 251, 251, 0.2)',
    borderColor: COLORS.neonCyan,
  },
  queueIndexText: {
    fontSize: FONTS.small,
    color: COLORS.neonPink,
    fontWeight: 'bold',
  },
  queueIndexTextFocused: {
    color: COLORS.neonCyan,
  },
  albumArt: {
    width: 56,
    height: 56,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: 'rgba(255, 124, 245, 0.3)',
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
    color: COLORS.neonCyan,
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
  playHint: {
    backgroundColor: COLORS.neonCyan,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    shadowColor: COLORS.neonCyan,
    shadowOffset: { width: 0, height: 0 },
    shadowRadius: 8,
    shadowOpacity: 0.6,
  },
  playHintText: {
    color: COLORS.background,
    fontSize: FONTS.small,
    fontWeight: 'bold',
  },
})
