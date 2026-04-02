import { useState } from 'react'
import VotingWindow from '../components/VotingWindow'
import StarRating from '../components/StarRating'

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

const styles = {
  container: {
    height: '100dvh',
    backgroundColor: '#0a0a0f',
    display: 'flex',
    flexDirection: 'column',
    padding: '16px',
    gap: '12px',
    boxSizing: 'border-box',
    overflow: 'hidden',
  },
  countdownOverlay: {
    position: 'fixed',
    top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.85)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2000,
  },
  countdownNumber: {
    fontSize: '12rem',
    fontWeight: 'bold',
    color: '#ff2d55',
    textShadow: '0 0 40px #ff2d55',
  },
  nextBanner: {
    position: 'fixed',
    top: 0, left: 0, right: 0,
    backgroundColor: '#1db954',
    padding: '16px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    zIndex: 1000,
    boxShadow: '0 4px 20px rgba(29, 185, 84, 0.4)',
  },
  nextBannerContent: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  nextBannerIcon: { fontSize: '2rem' },
  nextBannerTitle: {
    color: '#ffffff',
    fontWeight: 'bold',
    fontSize: '1rem',
    margin: 0,
  },
  nextBannerTrack: {
    color: 'rgba(255,255,255,0.85)',
    fontSize: '0.85rem',
    margin: '4px 0 0 0',
  },
  nextBannerClose: {
    background: 'none',
    border: 'none',
    color: '#ffffff',
    fontSize: '1.2rem',
    cursor: 'pointer',
    padding: '4px 8px',
  },
  errorBanner: {
    position: 'fixed',
    top: 0, left: 0, right: 0,
    backgroundColor: '#e53e3e',
    padding: '16px',
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    zIndex: 1000,
    boxShadow: '0 4px 20px rgba(229, 62, 62, 0.4)',
  },
  errorIcon: { fontSize: '1.5rem' },
  errorText: {
    color: '#ffffff',
    fontSize: '0.9rem',
    margin: 0,
    fontWeight: 'bold',
  },
  resultBanner: {
    backgroundColor: '#12121a',
    borderRadius: '12px',
    padding: '16px',
    border: '1px solid rgba(255,215,0,0.3)',
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
    flexShrink: 0,
  },
  resultTitle: {
    color: '#FFD700',
    fontSize: '1rem',
    fontWeight: 'bold',
    margin: 0,
  },
  resultTrack: {
    color: '#b3b3b3',
    fontSize: '0.85rem',
    margin: 0,
  },
  resultStats: {
    display: 'flex',
    gap: '16px',
    marginTop: '8px',
  },
  resultStat: {
    color: '#ffffff',
    fontSize: '0.9rem',
    fontWeight: 'bold',
  },
  header: {
    flexShrink: 0,
    paddingTop: '8px',
  },
  headerTop: {
    display: 'flex',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  title: {
    color: '#ffffff',
    fontSize: '1.3rem',
    margin: '0 0 4px 0',
  },
  subtitle: {
    color: '#b3b3b3',
    fontSize: '0.85rem',
    margin: 0,
  },
  singingBadge: {
    color: '#ff2d55',
    fontSize: '0.9rem',
    fontWeight: 'bold',
    margin: 0,
  },
  votingRow: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  applauseButton: {
    fontSize: '2.5rem',
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    padding: '8px',
    userSelect: 'none',
    WebkitUserSelect: 'none',
  },
  form: {
    display: 'flex',
    gap: '8px',
    flexShrink: 0,
  },
  input: {
    flex: 1,
    padding: '12px 16px',
    borderRadius: '12px',
    border: '1px solid #333',
    backgroundColor: '#12121a',
    color: '#ffffff',
    fontSize: '1rem',
    outline: 'none',
  },
  button: {
    padding: '12px 20px',
    borderRadius: '12px',
    border: 'none',
    backgroundColor: '#1db954',
    color: '#ffffff',
    fontSize: '1rem',
    fontWeight: 'bold',
    cursor: 'pointer',
    flexShrink: 0,
  },
  results: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    overflowY: 'auto',
    paddingBottom: '16px',
  },
  trackCard: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    backgroundColor: '#12121a',
    borderRadius: '12px',
    padding: '12px',
    flexShrink: 0,
  },
  albumArt: {
    width: '48px',
    height: '48px',
    borderRadius: '6px',
    objectFit: 'cover',
    flexShrink: 0,
  },
  trackInfo: {
    flex: 1,
    minWidth: 0,
  },
  trackName: {
    color: '#ffffff',
    fontSize: '0.95rem',
    margin: '0 0 2px 0',
    fontWeight: 'bold',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  trackArtist: {
    color: '#b3b3b3',
    fontSize: '0.8rem',
    margin: 0,
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  addButton: {
    width: '36px',
    height: '36px',
    borderRadius: '50%',
    border: 'none',
    color: '#ffffff',
    fontSize: '1.2rem',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
}