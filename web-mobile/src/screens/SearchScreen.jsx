import { useState } from 'react'
import VotingWindow from '../components/VotingWindow'
import StarRating from '../components/StarRating'
import { styles } from './SearchScreen.styles'

export default function SearchScreen({
  userName, socket, backendUrl, spotifyToken,
  isNext, nextTrack, onNextDismiss,
  queueError, countdown,
  currentSinger, votingWindow, lastSongResult, onVote
}) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const [added, setAdded] = useState(null)
  const [applauding, setApplauding] = useState(false)
  const [myVote, setMyVote] = useState(null)

  const isSinging = currentSinger === userName

  const handleSearch = async (e) => {
    e.preventDefault()
    if (!query.trim()) return
    setLoading(true)
    try {
      const res = await fetch(
        `${backendUrl}/spotify/search?q=${encodeURIComponent(query)}`,
        { headers: spotifyToken ? { Authorization: `Bearer ${spotifyToken}` } : {} }
      )
      const data = await res.json()
      setResults(data.tracks?.items || [])
    } catch (err) {
      console.log('Error búsqueda:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleAddToQueue = (track) => {
    socket.emit('add_to_queue', {
      name: userName,
      track: {
        id: track.id,
        uri: track.uri,
        name: track.name,
        artist: track.artists.map(a => a.name).join(', '),
        image: track.album.images[0]?.url,
        duration_ms: track.duration_ms,
      }
    })
    setAdded(track.id)
    setTimeout(() => setAdded(null), 3000)
  }

  const handleApplause = () => {
    socket.emit('applause', { name: userName })
    setApplauding(true)
    setTimeout(() => setApplauding(false), 600)
  }

  const handleVote = (stars) => {
    setMyVote(stars)
    onVote(stars)
  }

  return (
    <div style={styles.container}>
      {/* Ventana de votación post-canción */}
      {votingWindow && (
        <VotingWindow
          votingWindow={votingWindow}
          userName={userName}
          onVote={handleVote}
        />
      )}

      {/* Countdown personal */}
      {countdown && countdown > 0 && (
        <div style={styles.countdownOverlay}>
          <span style={styles.countdownNumber}>{countdown}</span>
        </div>
      )}

      {/* Banner siguiente */}
      {isNext && (
        <div style={styles.nextBanner}>
          <div style={styles.nextBannerContent}>
            <span style={styles.nextBannerIcon}>🎤</span>
            <div>
              <p style={styles.nextBannerTitle}>¡Prepárate, eres el siguiente!</p>
              <p style={styles.nextBannerTrack}>{nextTrack?.name} — {nextTrack?.artist}</p>
            </div>
          </div>
          <button style={styles.nextBannerClose} onClick={onNextDismiss}>✕</button>
        </div>
      )}

      {/* Banner error cola */}
      {queueError && (
        <div style={styles.errorBanner}>
          <span style={styles.errorIcon}>⚠️</span>
          <p style={styles.errorText}>{queueError}</p>
        </div>
      )}

      {/* Resultado última canción */}
      {lastSongResult && (
        <div style={styles.resultBanner}>
          <p style={styles.resultTitle}>🎤 {lastSongResult.singerName}</p>
          <p style={styles.resultTrack}>{lastSongResult.trackName}</p>
          <div style={styles.resultStats}>
            <span style={styles.resultStat}>⭐ {lastSongResult.avgStars > 0 ? lastSongResult.avgStars.toFixed(1) : 'Sin votos'}</span>
            <span style={styles.resultStat}>👏 {lastSongResult.applauseCount}</span>
            <span style={styles.resultStat}>🗳️ {lastSongResult.totalVotes} votos</span>
          </div>
        </div>
      )}

      <div style={styles.header}>
        <div style={styles.headerTop}>
          <div>
            <h2 style={styles.title}>Hola, {userName} 👋</h2>
            {isSinging ? (
              <p style={styles.singingBadge}>🎤 ¡Ahora estás cantando!</p>
            ) : currentSinger ? (
              <div style={styles.votingRow}>
                <p style={styles.subtitle}>Cantando: {currentSinger}</p>
                <StarRating onVote={handleVote} initialValue={myVote || 0} />
              </div>
            ) : (
              <p style={styles.subtitle}>Busca una canción para cantar</p>
            )}
          </div>
          <button
            style={{
              ...styles.applauseButton,
              transform: applauding ? 'scale(1.3)' : 'scale(1)',
              transition: 'transform 0.15s ease',
            }}
            onClick={handleApplause}
          >
            👏
          </button>
        </div>
      </div>

      <form onSubmit={handleSearch} style={styles.form}>
        <input
          style={styles.input}
          type="text"
          placeholder="Buscar canción o artista..."
          value={query}
          onChange={e => setQuery(e.target.value)}
        />
        <button style={styles.button} type="submit" disabled={loading}>
          {loading ? '...' : 'Buscar'}
        </button>
      </form>

      <div style={styles.results}>
        {results.map(track => (
          <div key={track.id} style={styles.trackCard}>
            <img
              src={track.album.images[0]?.url}
              alt={track.name}
              style={styles.albumArt}
            />
            <div style={styles.trackInfo}>
              <p style={styles.trackName}>{track.name}</p>
              <p style={styles.trackArtist}>{track.artists.map(a => a.name).join(', ')}</p>
            </div>
            <button
              style={{
                ...styles.addButton,
                backgroundColor: added === track.id ? '#158a3e' : '#1db954'
              }}
              onClick={() => handleAddToQueue(track)}
              disabled={added === track.id}
            >
              {added === track.id ? '✓' : '+'}
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
