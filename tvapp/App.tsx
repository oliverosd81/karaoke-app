import React, { useEffect, useState, useRef } from 'react'
import { NavigationContainer, NavigationContainerRef } from '@react-navigation/native'
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import { LogBox, View, ActivityIndicator, BackHandler } from 'react-native'
import IdleScreen from './src/screens/IdleScreen'
import PlayerScreen from './src/screens/PlayerScreen'
import LoginScreen from './src/screens/LoginScreen'
import RankingScreen from './src/screens/RankingScreen'
import SongResultOverlay from './src/components/SongResultOverlay'
import { connectSocket, disconnectSocket } from './src/services/socket'
import { getAccessToken, sendTokenToBackend } from './src/services/spotify'

LogBox.ignoreLogs(['Expected static flag was missing'])

type RootStackParamList = {
  Idle: undefined
  Player: undefined
}

type RankingEntry = {
  singerName: string
  songs: any[]
  totalApplause: number
  totalVotes: number
  avgStars: number
  songCount: number
  score: number
}

const Stack = createNativeStackNavigator<RootStackParamList>()

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [checking, setChecking] = useState(true)
  const [navReady, setNavReady] = useState(false)
  const [showRanking, setShowRanking] = useState(false)
  const [rankingData, setRankingData] = useState<RankingEntry[]>([])
  const [songResult, setSongResult] = useState(null)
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

    socket.on('song_result', ({ song }: { song: any }) => {
      setSongResult(song)
    })

    socket.on('ranking_data', ({ ranking: newRanking }: { ranking: RankingEntry[] }) => {
      setRankingData(newRanking)
      setShowRanking(true)
    })

    return () => {
      socket.off('track_update')
      socket.off('queue_empty')
      socket.off('song_result')
      socket.off('ranking_data')
    }
  }, [navReady])

  useEffect(() => {
    const handleMenuButton = () => {
      if (showRanking) {
        setShowRanking(false)
        return true
      }
      const socket = connectSocket()
      socket.emit('request_ranking')
      return true
    }

    const subscription = BackHandler.addEventListener('hardwareBackPress', handleMenuButton)
    return () => subscription.remove()
  }, [showRanking])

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

  if (showRanking) {
    return (
      <RankingScreen
        ranking={rankingData}
        onClose={() => setShowRanking(false)}
      />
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
      {songResult && (
        <SongResultOverlay
          song={songResult}
          onDone={() => setSongResult(null)}
        />
      )}
    </NavigationContainer>
  )
}