import React from 'react'
import { View, StyleSheet } from 'react-native'
import { COLORS } from '../utils/constants'

export default function NeonBackground({ children }) {
  return (
    <View style={styles.container}>
      <View style={styles.cornerTopRight} />
      <View style={styles.cornerBottomLeft} />
      <View style={styles.content}>
        {children}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    position: 'relative',
  },
  cornerTopRight: {
    position: 'absolute',
    width: 400,
    height: 400,
    borderRadius: 200,
    backgroundColor: COLORS.neonPurple,
    opacity: 0.06,
    top: -150,
    right: -100,
  },
  cornerBottomLeft: {
    position: 'absolute',
    width: 400,
    height: 400,
    borderRadius: 200,
    backgroundColor: COLORS.neonCyan,
    opacity: 0.06,
    bottom: -150,
    left: -100,
  },
  content: {
    flex: 1,
  },
})