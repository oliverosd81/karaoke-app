import { StyleSheet } from 'react-native'
import { COLORS, FONTS } from '../utils/constants'

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 80,
    paddingVertical: 40,
    gap: 24,
  },
  title: {
    fontSize: FONTS.xxlarge,
    color: COLORS.text,
    fontWeight: 'bold',
    textAlign: 'center',
    textShadowColor: '#FFD700',
    textShadowRadius: 20,
  },
  list: {
    gap: 12,
    paddingBottom: 20,
  },
  rankingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 20,
    gap: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  rankingItemTop: {
    borderColor: 'rgba(255,215,0,0.3)',
    backgroundColor: 'rgba(255,215,0,0.05)',
  },
  medal: {
    fontSize: 40,
    width: 56,
    textAlign: 'center',
  },
  singerInfo: {
    flex: 1,
    gap: 4,
  },
  singerName: {
    fontSize: FONTS.large,
    color: COLORS.text,
    fontWeight: 'bold',
  },
  songCount: {
    fontSize: FONTS.small,
    color: COLORS.textMuted,
  },
  songDetail: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  statsContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  statBox: {
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 12,
    padding: 12,
    minWidth: 70,
  },
  statValue: {
    fontSize: FONTS.large,
    color: COLORS.text,
    fontWeight: 'bold',
  },
  statLabel: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  scoreBox: {
    backgroundColor: 'rgba(255,215,0,0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255,215,0,0.3)',
  },
  scoreValue: {
    fontSize: FONTS.large,
    color: '#FFD700',
    fontWeight: 'bold',
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    fontSize: FONTS.large,
    color: COLORS.textMuted,
  },
  closeHint: {
    fontSize: FONTS.small,
    color: COLORS.textMuted,
    textAlign: 'center',
  },
})
