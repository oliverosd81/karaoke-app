import { StyleSheet } from 'react-native'
import { COLORS } from '../utils/constants'

export const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 998,
  },
  number: {
    fontSize: 200,
    fontWeight: 'bold',
    color: COLORS.text,
    textShadowColor: COLORS.neonPink,
    textShadowRadius: 40,
  },
})
