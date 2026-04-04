import React from 'react'
import { View } from 'react-native'
import { styles } from './NeonBackground.styles'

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

