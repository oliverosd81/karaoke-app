import { StyleSheet } from 'react-native'
import { COLORS, FONTS } from '../utils/constants'

export const styles = StyleSheet.create({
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
    color: COLORS.neonCyan,
    textShadowColor: COLORS.neonCyan,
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
    backgroundColor: COLORS.surfaceContainerHigh,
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
