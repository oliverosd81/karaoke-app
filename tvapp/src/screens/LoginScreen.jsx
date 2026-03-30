import React, { useState, useRef, useEffect } from 'react'
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator, Animated } from 'react-native'
import { WebView } from 'react-native-webview'
import { COLORS, FONTS } from '../utils/constants'
import { getAuthUrl, exchangeCodeForToken } from '../services/spotify'
import NeonBackground from '../components/NeonBackground'

export default function LoginScreen({ onLoginSuccess }) {
  const [showWebView, setShowWebView] = useState(false)
  const [loading, setLoading] = useState(false)
  const handledRef = useRef(false)

  const titleGlow = useRef(new Animated.Value(0)).current
  const buttonGlow = useRef(new Animated.Value(0)).current
  const buttonScale = useRef(new Animated.Value(1)).current

  useEffect(() => {
    // Animate title glow
    const titleAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(titleGlow, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: false,
        }),
        Animated.timing(titleGlow, {
          toValue: 0,
          duration: 2000,
          useNativeDriver: false,
        }),
      ])
    )

    // Animate button glow
    const buttonAnimation = Animated.loop(
      Animated.sequence([
        Animated.timing(buttonGlow, {
          toValue: 1,
          duration: 1500,
          useNativeDriver: false,
        }),
        Animated.timing(buttonGlow, {
          toValue: 0,
          duration: 1500,
          useNativeDriver: false,
        }),
      ])
    )

    titleAnimation.start()
    buttonAnimation.start()

    return () => {
      titleAnimation.stop()
      buttonAnimation.stop()
    }
  }, [])

  const handlePressIn = () => {
    Animated.spring(buttonScale, {
      toValue: 0.95,
      useNativeDriver: true,
    }).start()
  }

  const handlePressOut = () => {
    Animated.spring(buttonScale, {
      toValue: 1,
      useNativeDriver: true,
    }).start()
  }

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

  const titleShadowOpacity = titleGlow.interpolate({
    inputRange: [0, 1],
    outputRange: [0.5, 1],
  })

  const buttonShadowOpacity = buttonGlow.interpolate({
    inputRange: [0, 1],
    outputRange: [0.4, 0.9],
  })

  return (
    <NeonBackground particleIntensity="medium">
      <View style={styles.container}>
        <Animated.Text
          style={[
            styles.title,
            {
              textShadowRadius: 30,
              textShadowOpacity: titleShadowOpacity,
            },
          ]}
        >
          🎤 Karaoke onFire
        </Animated.Text>
        <Text style={styles.subtitle}>Conecta tu cuenta de Spotify</Text>
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={COLORS.neonPink} />
            <Text style={styles.loadingText}>Conectando...</Text>
          </View>
        ) : (
          <Animated.View
            style={[
              styles.buttonWrapper,
              {
                transform: [{ scale: buttonScale }],
              },
            ]}
          >
            <TouchableOpacity
              style={styles.button}
              onPressIn={handlePressIn}
              onPressOut={handlePressOut}
              onPress={() => {
                handledRef.current = false
                setShowWebView(true)
              }}
              activeOpacity={0.9}
            >
              <Animated.View
                style={[
                  styles.buttonGlow,
                  {
                    opacity: buttonShadowOpacity,
                  },
                ]}
              />
              <Text style={styles.buttonText}>Conectar con Spotify</Text>
            </TouchableOpacity>
          </Animated.View>
        )}
      </View>
    </NeonBackground>
  )
}

const styles = StyleSheet.create({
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