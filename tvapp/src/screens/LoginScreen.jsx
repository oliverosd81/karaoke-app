import React, { useState, useRef } from 'react'
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native'
import { WebView } from 'react-native-webview'
import { COLORS, FONTS } from '../utils/constants'
import { getAuthUrl, exchangeCodeForToken } from '../services/spotify'

export default function LoginScreen({ onLoginSuccess }) {
  const [showWebView, setShowWebView] = useState(false)
  const [loading, setLoading] = useState(false)
  const handledRef = useRef(false)

  const handleNavigationChange = async (navState) => {
    const { url } = navState
    if (url && url.includes('mykaraokeapp') && !handledRef.current) {
      handledRef.current = true
      const codeMatch = url.match(/code=([^&]+)/)
      if (codeMatch) {
        const code = codeMatch[1]
        setLoading(true)
        setShowWebView(false)
        try {
          const result = await exchangeCodeForToken(code)
          if (result.access_token) {
            onLoginSuccess()
          } else {
            console.log('Error en token:', JSON.stringify(result))
            setLoading(false)
            handledRef.current = false
          }
        } catch (err) {
          console.log('Error:', err.message)
          setLoading(false)
          handledRef.current = false
        }
      }
    }
  }

  if (showWebView) {
    return (
      <WebView
        source={{ uri: getAuthUrl() }}
        onNavigationStateChange={handleNavigationChange}
        style={{ flex: 1 }}
      />
    )
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>🎤 Karaoke onFire</Text>
      <Text style={styles.subtitle}>Conecta tu cuenta de Spotify</Text>
      {loading ? (
        <ActivityIndicator size="large" color={COLORS.primary} />
      ) : (
        <TouchableOpacity
          style={styles.button}
          onPress={() => {
            handledRef.current = false
            setShowWebView(true)
          }}
        >
          <Text style={styles.buttonText}>Conectar con Spotify</Text>
        </TouchableOpacity>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 24,
  },
  title: {
    fontSize: FONTS.xxlarge,
    color: COLORS.text,
    fontWeight: 'bold',
  },
  subtitle: {
    fontSize: FONTS.large,
    color: COLORS.textSecondary,
  },
  button: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 48,
    paddingVertical: 16,
    borderRadius: 50,
  },
  buttonText: {
    color: COLORS.text,
    fontSize: FONTS.medium,
    fontWeight: 'bold',
  },
})