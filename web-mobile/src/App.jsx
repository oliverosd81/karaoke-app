import { useState, useEffect } from 'react'
import { io } from 'socket.io-client'
import JoinScreen from './screens/JoinScreen'
import SearchScreen from './screens/SearchScreen'

const BACKEND_URL = 'http://192.168.0.23:3001'

let socket = null

export default function App() {
  const [userName, setUserName] = useState(null)
  const [connected, setConnected] = useState(false)
  const [spotifyToken, setSpotifyToken] = useState(null)
  const [isNext, setIsNext] = useState(false)
  const [nextTrack, setNextTrack] = useState(null)
  const [queueError, setQueueError] = useState(null)
  const [countdown, setCountdown] = useState(null)

  useEffect(() => {
    socket = io(BACKEND_URL, { transports: ['websocket'] })
    socket.on('connect', () => setConnected(true))
    socket.on('disconnect', () => setConnected(false))
    socket.on('spotify_token', ({ token }) => setSpotifyToken(token))
    socket.on('you_are_next', ({ track }) => {
      setIsNext(true)
      setNextTrack(track)
    })
    socket.on('countdown_personal', ({ count }) => {
      setCountdown(count)
      setTimeout(() => setCountdown(null), 1000)
    })
    socket.on('queue_limit_reached', ({ message }) => {
      setQueueError(message)
      setTimeout(() => setQueueError(null), 4000)
    })
    return () => socket?.disconnect()
  }, [])

  const handleJoin = (name) => {
    socket.emit('register', { role: 'user', name })
    setUserName(name)
  }

  if (!userName) {
    return <JoinScreen onJoin={handleJoin} connected={connected} />
  }

  return (
    <SearchScreen
      userName={userName}
      socket={socket}
      backendUrl={BACKEND_URL}
      spotifyToken={spotifyToken}
      isNext={isNext}
      nextTrack={nextTrack}
      onNextDismiss={() => setIsNext(false)}
      queueError={queueError}
      countdown={countdown}
    />
  )
}