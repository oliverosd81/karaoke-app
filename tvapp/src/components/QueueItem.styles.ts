import { StyleSheet } from 'react-native'
import { COLORS, FONTS } from '../utils/constants'

export const styles = StyleSheet.create({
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
})
