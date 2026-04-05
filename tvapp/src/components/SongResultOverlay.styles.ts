import { StyleSheet } from 'react-native'
import { COLORS, FONTS } from '../utils/constants'

export const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.75)',
    zIndex: 500,
  },
  card: {
    backgroundColor: COLORS.surfaceContainerHigh,
    borderRadius: 24,
    padding: 48,
    alignItems: 'center',
    gap: 12,
    minWidth: 400,
    borderWidth: 1,
    borderColor: 'rgba(255, 124, 245, 0.3)',
  },
  finishedLabel: {
    fontSize: FONTS.small,
    color: COLORS.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 2,
  },
  singerName: {
    fontSize: FONTS.xlarge,
    color: COLORS.text,
    fontWeight: 'bold',
    textShadowColor: COLORS.neonPink,
    textShadowRadius: 15,
  },
  trackName: {
    fontSize: FONTS.large,
    color: COLORS.textSecondary,
    fontWeight: 'bold',
  },
  artistName: {
    fontSize: FONTS.medium,
    color: COLORS.textMuted,
  },
  divider: {
    width: '80%',
    height: 1,
    backgroundColor: COLORS.outlineVariant,
    marginVertical: 8,
  },
  starsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  star: {
    fontSize: 40,
  },
  avgStars: {
    fontSize: FONTS.xlarge,
    color: '#FFD700',
    fontWeight: 'bold',
  },
  voteCount: {
    fontSize: FONTS.small,
    color: COLORS.textMuted,
  },
  noVotes: {
    fontSize: FONTS.medium,
    color: COLORS.textMuted,
  },
  applauseRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 8,
  },
  applauseIcon: {
    fontSize: 28,
  },
  applauseCount: {
    fontSize: FONTS.medium,
    color: COLORS.textSecondary,
    fontWeight: 'bold',
  },
})
