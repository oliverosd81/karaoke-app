import { StyleSheet } from 'react-native'
import { COLORS, FONTS } from '../utils/constants'

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 24,
  },
  title: {
    fontSize: FONTS.xxlarge,
    color: COLORS.text,
    fontWeight: 'bold',
    textShadowColor: COLORS.neonPink,
    textShadowRadius: 20,
  },
  subtitle: {
    fontSize: FONTS.large,
    color: COLORS.textSecondary,
    textShadowColor: COLORS.neonCyan,
    textShadowRadius: 10,
  },
  loadingContainer: {
    alignItems: 'center',
    gap: 16,
  },
  loadingText: {
    color: COLORS.textSecondary,
    fontSize: FONTS.medium,
  },
  buttonWrapper: {
    marginTop: 16,
  },
  button: {
    backgroundColor: COLORS.neonPink,
    paddingHorizontal: 48,
    paddingVertical: 18,
    borderRadius: 50,
    borderWidth: 2,
    borderColor: COLORS.neonPink,
    position: 'relative',
    overflow: 'visible',
  },
  buttonFocused: {
    borderColor: COLORS.neonCyan,
    shadowColor: COLORS.neonCyan,
    shadowOffset: { width: 0, height: 0 },
    shadowRadius: 30,
    shadowOpacity: 1,
  },
  buttonGlow: {
    position: 'absolute',
    top: -4,
    left: -4,
    right: -4,
    bottom: -4,
    borderRadius: 54,
    backgroundColor: COLORS.neonPink,
  },
  buttonText: {
    color: COLORS.text,
    fontSize: FONTS.medium,
    fontWeight: 'bold',
    textShadowColor: COLORS.background,
    textShadowRadius: 2,
  },
})
