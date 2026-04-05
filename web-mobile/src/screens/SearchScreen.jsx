import { useState, useEffect } from 'react'
import VotingWindow from '../components/VotingWindow'
import StarRating from '../components/StarRating'
import BottomNav from '../components/BottomNav'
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
  const [activeTab, setActiveTab] = useState('songs')

  const isSinging = currentSinger === userName

  // Auto-switch a Vote cuando abre la ventana de votación
  useEffect(() => {
    if (votingWindow) setActiveTab('vote')
  }, [votingWindow])

  // Resetear myVote cuando cambia la canción
  useEffect(() => {
    setMyVote(null)
  }, [currentSinger])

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

      {/* ── OVERLAYS GLOBALES ── */}
      {votingWindow && (
        <VotingWindow votingWindow={votingWindow} userName={userName} onVote={handleVote} />
      )}
      {countdown && countdown > 0 && (
        <div style={styles.countdownOverlay}>
          <span style={styles.countdownNumber}>{countdown}</span>
        </div>
      )}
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
      {queueError && (
        <div style={styles.errorBanner}>
          <span style={styles.errorIcon}>⚠️</span>
          <p style={styles.errorText}>{queueError}</p>
        </div>
      )}

      {/* ── CONTENIDO DE TABS ── */}
      <div style={styles.content}>

        {/* TAB: SESIÓN */}
        {activeTab === 'session' && (
          <div style={styles.tabContent}>
            <p style={styles.sessionName}>Hola, {userName} 👋</p>

            {currentSinger ? (
              <div style={styles.nowPlayingCard}>
                <p style={styles.nowPlayingLabel}>CANTANDO AHORA</p>
                <p style={styles.nowPlayingSinger}>{currentSinger}</p>
                {isSinging && <p style={styles.singingBadge}>🎤 ¡Eres tú!</p>}
              </div>
            ) : (
              <div style={styles.noSongCard}>
                <span style={styles.noSongIcon}>🎙️</span>
                <p style={styles.noSongText}>Sin canción en curso</p>
              </div>
            )}

            {lastSongResult && (
              <div style={styles.resultBanner}>
                <p style={styles.resultTitle}>🎤 {lastSongResult.singerName}</p>
                <p style={styles.resultTrack}>{lastSongResult.trackName}</p>
                <div style={styles.resultStats}>
                  <span style={styles.resultStat}>
                    ⭐ {lastSongResult.avgStars > 0 ? lastSongResult.avgStars.toFixed(1) : 'Sin votos'}
                  </span>
                  <span style={styles.resultStat}>👏 {lastSongResult.applauseCount}</span>
                  <span style={styles.resultStat}>🗳️ {lastSongResult.totalVotes} votos</span>
                </div>
              </div>
            )}

            {isNext && nextTrack && (
              <div style={styles.nextUpCard}>
                <p style={styles.nextUpLabel}>A CONTINUACIÓN</p>
                <p style={styles.nextUpTrack}>{nextTrack.name}</p>
                <p style={styles.nextUpArtist}>{nextTrack.artist}</p>
              </div>
            )}
          </div>
        )}

        {/* TAB: CANCIONES */}
        {activeTab === 'songs' && (
          <div style={styles.tabContent}>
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
                      background: added === track.id
                        ? '#00fbfb'
                        : 'linear-gradient(135deg, #ff7cf5, #ff51fa)',
                      color: added === track.id ? '#005c5c' : '#580058',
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
        )}

        {/* TAB: VOTAR */}
        {activeTab === 'vote' && (
          <div style={styles.voteTabContent}>
            {isSinging ? (
              <>
                <span style={styles.voteIcon}>🎤</span>
                <p style={styles.singerSelfText}>¡Eso fue tuyo!</p>
                <p style={styles.singerSelfSub}>El público está valorando tu actuación</p>
              </>
            ) : currentSinger ? (
              <>
                <p style={styles.voteLabel}>VOTANDO A</p>
                <p style={styles.voteSinger}>{currentSinger}</p>
                <div style={styles.starsWrapper}>
                  <StarRating onVote={handleVote} initialValue={myVote || 0} />
                </div>
                {myVote && (
                  <p style={styles.myVoteConfirm}>Has votado {myVote} ⭐</p>
                )}
              </>
            ) : (
              <>
                <span style={styles.voteIcon}>⭐</span>
                <p style={styles.noVoteText}>Sin canción en curso</p>
                <p style={styles.noVoteSub}>
                  El voto se habilita cuando alguien está cantando
                </p>
              </>
            )}
          </div>
        )}

        {/* TAB: APLAUDIR */}
        {activeTab === 'react' && (
          <div style={styles.reactTabContent}>
            <p style={styles.reactTitle}>APLAUDIR</p>
            <button
              style={{
                ...styles.applauseBig,
                transform: applauding ? 'scale(0.92)' : 'scale(1)',
                boxShadow: applauding
                  ? '0 0 70px rgba(255, 124, 245, 0.9), 0 0 30px rgba(0, 251, 251, 0.4)'
                  : '0 0 30px rgba(255, 124, 245, 0.25)',
              }}
              onClick={handleApplause}
            >
              👏
            </button>
            <p style={styles.reactHint}>Toca para animar al cantante</p>
          </div>
        )}

      </div>

      {/* ── BOTTOM NAV ── */}
      <BottomNav
        activeTab={activeTab}
        onTabChange={setActiveTab}
        hasVoteActivity={!!currentSinger && !isSinging && !myVote}
        hasVotingWindow={!!votingWindow}
      />
    </div>
  )
}
