import React, { useEffect, useState, useRef } from 'react'
import { NavigationContainer, NavigationContainerRef } from '@react-navigation/native'
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import { LogBox, View, ActivityIndicator } from 'react-native'
import IdleScreen from './src/screens/IdleScreen'
import PlayerScreen from './src/screens/PlayerScreen'
import LoginScreen from './src/screens/LoginScreen'
import { connectSocket, disconnectSocket } from './src/services/socket'
import { getAccessToken, sendTokenToBackend } from './src/services/spotify'

LogBox.ignoreLogs(['Expected static flag was missing'])

type RootStackParamList = {
  Idle: undefined
  Player: undefined
}

const Stack = createNativeStackNavigator<RootStackParamList>()

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [checking, setChecking] = useState(true)
  const [navReady, setNavReady] = useState(false)
  const navigationRef = useRef<NavigationContainerRef<RootStackParamList>>(null)

  useEffect(() => {
    const init = async () => {
      const socket = connectSocket()
      await checkAuth()
      return () => socket?.disconnect()
    }
    init()

    const tokenRefreshInterval = setInterval(async () => {
      await sendTokenToBackend()
    }, 30 * 60 * 1000)

    return () => {
      clearInterval(tokenRefreshInterval)
      disconnectSocket()
    }
  }, [])

  useEffect(() => {
    if (!navReady) return
    const socket = connectSocket()

    socket.on('track_update', (_track: unknown) => {
      navigationRef.current?.navigate('Player')
    })

    socket.on('queue_empty', () => {
      navigationRef.current?.navigate('Idle')
    })

    return () => {
      socket.off('track_update')
      socket.off('queue_empty')
    }
  }, [navReady])

  const checkAuth = async () => {
    const token = await getAccessToken()
    if (token) await sendTokenToBackend()
    setIsAuthenticated(!!token)
    setChecking(false)
  }

  if (checking) {
    return (
      <View style={{ flex: 1, backgroundColor: '#0a0a0f', alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator size="large" color="#1db954" />
      </View>
    )
  }

  if (!isAuthenticated) {
    return (
      <LoginScreen onLoginSuccess={() => {
        sendTokenToBackend()
        setIsAuthenticated(true)
      }} />
    )
  }

  return (
    <NavigationContainer
      ref={navigationRef}
      onReady={() => setNavReady(true)}
    >
      <Stack.Navigator
        initialRouteName="Idle"
        screenOptions={{ headerShown: false }}
      >
        <Stack.Screen name="Idle" component={IdleScreen} />
        <Stack.Screen name="Player" component={PlayerScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  )
}