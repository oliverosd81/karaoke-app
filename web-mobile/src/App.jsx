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
  const [currentSinger, setCurrentSinger] = useState(null)
  const [votingWindow, setVotingWindow] = useState(null)
  const [lastSongResult, setLastSongResult] = useState(null)

  useEffect(() => {
    socket = io(BACKEND_URL, { transports: ['websocket'] })
    socket.on('connect', () => setConnected(true))
    socket.on('disconnect', () => setConnected(false))
    socket.on('spotify_token', ({ token }) => setSpotifyToken(token))
    socket.on('you_are_next', ({ track }) => {
      setIsNext(true)
      setNextTrack(track)
    })
    socket.on('queue_limit_reached', ({ message }) => {
      setQueueError(message)
      setTimeout(() => setQueueError(null), 4000)
    })
    socket.on('countdown_personal', ({ count }) => {
      setCountdown(count)
      setTimeout(() => setCountdown(null), 1000)
    })
    socket.on('track_update', (track) => {
      setCurrentSinger(track.singerName || null)
      setLastSongResult(null)
      setVotingWindow(null)
    })
    socket.on('voting_window_open', ({ singerName, duration }) => {
      setCurrentSinger(singerName)
      setVotingWindow({ singerName, duration, openedAt: Date.now() })
    })
    socket.on('voting_window_closed', () => {
      setVotingWindow(null)
    })
    socket.on('song_result', ({ song }) => {
      setLastSongResult(song)
      setCurrentSinger(null)
      setTimeout(() => setLastSongResult(null), 8000)
    })
    return () => socket?.disconnect()
  }, [])

  const handleJoin = (name) => {
    socket.emit('register', { role: 'user', name })
    setUserName(name)
  }

  const handleVote = (stars) => {
    if (!userName) return
    socket.emit('vote', { userName, stars })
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
      currentSinger={currentSinger}
      votingWindow={votingWindow}
      lastSongResult={lastSongResult}
      onVote={handleVote}
    />
  )
}