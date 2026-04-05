import { StyleSheet } from 'react-native'
import { COLORS } from '../utils/constants'

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    position: 'relative',
  },
  cornerTopRight: {
    position: 'absolute',
    width: 500,
    height: 500,
    borderRadius: 250,
    backgroundColor: COLORS.neonPink,
    opacity: 0.07,
    top: -180,
    right: -120,
  },
  cornerBottomLeft: {
    position: 'absolute',
    width: 500,
    height: 500,
    borderRadius: 250,
    backgroundColor: COLORS.neonCyan,
    opacity: 0.07,
    bottom: -180,
    left: -120,
  },
  content: {
    flex: 1,
  },
})
