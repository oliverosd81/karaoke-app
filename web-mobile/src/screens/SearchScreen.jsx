/**
 * SearchScreen.jsx — Pantalla principal de la app móvil del karaoke
 *
 * Pantalla que se muestra tras unirse a la sesión. Contiene cuatro tabs
 * navegables mediante la BottomNav inferior:
 *
 *  - 'session'  🎙️  Sesión:    quién canta ahora, último resultado, siguiente canción
 *  - 'songs'    🔍  Canciones: buscador de Spotify y botón para añadir a la cola
 *  - 'vote'     ⭐  Votar:     estrellas para puntuar al cantante actual
 *  - 'react'    👏  Aplaudir:  botón grande de aplausos en tiempo real
 *
 * Además gestiona overlays globales que se superponen a cualquier tab:
 *  - VotingWindow: modal de 10 s para votar al terminar una canción
 *  - Countdown:    pantalla negra con número (3, 2, 1) antes de cantar
 *  - NextBanner:   banner superior "¡Prepárate, eres el siguiente!"
 *  - ErrorBanner:  aviso cuando se supera el límite de canciones en cola
 */

import { useState, useEffect } from 'react'
import VotingWindow from '../components/VotingWindow'
import StarRating from '../components/StarRating'
import BottomNav from '../components/BottomNav'
import { styles } from './SearchScreen.styles'

/**
 * Pantalla principal con tabs y gestión de overlays.
 *
 * @param {Object}        props
 * @param {string}        props.userName        - Nombre del usuario en la sesión
 * @param {Object}        props.socket          - Instancia de Socket.io ya conectada
 * @param {string}        props.backendUrl      - URL base del backend (para peticiones REST)
 * @param {string}        props.sessionSecret   - Secreto de sesión para la cabecera x-session-secret
 * @param {boolean}       props.isNext          - true si el usuario es el siguiente en la cola
 * @param {boolean}       props.showNextBanner  - true mientras el banner superior debe verse (se auto-oculta a los 5 s)
 * @param {Object|null}   props.nextTrack       - Pista que le corresponde cantar (si isNext)
 * @param {Function}      props.onNextDismiss   - Callback para cerrar el banner superior
 * @param {string|null}   props.queueError      - Mensaje de error de límite de cola
 * @param {number|null}   props.countdown       - Número del countdown personal (3, 2, 1) o null
 * @param {string|null}   props.currentSinger   - Nombre del cantante actual o null
 * @param {Object|null}   props.votingWindow    - Datos de la ventana de votación o null
 * @param {Object|null}   props.lastSongResult  - Resultado de la última canción o null
 * @param {Function}      props.onVote          - Callback que envía el voto al backend via socket
 */
export default function SearchScreen({
  userName, socket, backendUrl, sessionSecret,
  isNext, showNextBanner, nextTrack, onNextDismiss,
  queueError, countdown,
  currentSinger, votingWindow, lastSongResult, queue = [], onVote
}) {
  // ── ESTADO LOCAL ──

  /** Texto actual del campo de búsqueda de canciones. */
  const [query, setQuery] = useState('')

  /** Lista de pistas devueltas por la búsqueda de Spotify. */
  const [results, setResults] = useState([])

  /** true mientras se espera la respuesta de la API de búsqueda. */
  const [loading, setLoading] = useState(false)

  /**
   * ID de la última pista añadida a la cola.
   * Se usa para mostrar el estado "✓ añadida" en el botón durante 3 s.
   * null cuando ninguna pista está en estado de "recién añadida".
   */
  const [added, setAdded] = useState(null)

  /**
   * true durante los 600 ms después de pulsar el botón de aplausos,
   * para aplicar el efecto visual de pulsación (scale + glow).
   */
  const [applauding, setApplauding] = useState(false)

  /**
   * Número de estrellas que este usuario ya ha votado en la canción actual.
   * null si aún no ha votado. Se resetea cuando cambia el cantante.
   */
  const [myVote, setMyVote] = useState(null)

  /** Tab activa en la BottomNav. Valores posibles: 'session' | 'songs' | 'vote' | 'react'. */
  const [activeTab, setActiveTab] = useState('songs')

  // ── DERIVADOS DE ESTADO ──

  /**
   * true si el usuario actual es quien está cantando en este momento.
   * Se usa para mostrar el mensaje especial "¡Eso fue tuyo!" en lugar
   * del componente de estrellas.
   */
  const isSinging = currentSinger === userName

  // ── EFECTOS ──

  /**
   * Cuando el backend abre la ventana de votación, cambiar automáticamente
   * a la tab de Votar para que el usuario no tenga que navegar manualmente.
   */
  useEffect(() => {
    if (votingWindow) setActiveTab('vote')
  }, [votingWindow])

  /**
   * Resetear el voto personal cuando cambia el cantante.
   * Así el usuario puede votar en cada canción nueva sin interferencias
   * del voto anterior almacenado en myVote.
   */
  useEffect(() => {
    setMyVote(null)
  }, [currentSinger])

  // ── HANDLERS ──

  /**
   * Realiza la búsqueda de canciones en Spotify a través del proxy del backend.
   * El backend usa su token global server-side; el cliente nunca lo maneja.
   * Envía el secreto de sesión en la cabecera x-session-secret (Vuln 2).
   *
   * @param {React.FormEvent} e - Evento de submit del formulario de búsqueda
   */
  const handleSearch = async (e) => {
    e.preventDefault()
    if (!query.trim()) return
    setLoading(true)
    try {
      const res = await fetch(
        `${backendUrl}/spotify/search?q=${encodeURIComponent(query)}`,
        { headers: { 'x-session-secret': sessionSecret } }
      )
      const data = await res.json()
      // Extraer el array de pistas; si la respuesta no tiene items, usar array vacío
      setResults(data.tracks?.items || [])
    } catch (err) {
      console.log('Error búsqueda:', err)
    } finally {
      setLoading(false)
    }
  }

  /**
   * Emite el evento `add_to_queue` al backend para añadir la pista seleccionada.
   * Solo incluye los campos necesarios del objeto track de Spotify para no
   * enviar más datos de los necesarios por el socket.
   *
   * @param {Object} track - Objeto pista tal como devuelve la API de Spotify
   */
  const handleAddToQueue = (track) => {
    socket.emit('add_to_queue', {
      name: userName,
      track: {
        id: track.id,
        uri: track.uri,
        name: track.name,
        artist: track.artists.map(a => a.name).join(', '),  /* Múltiples artistas unidos con coma */
        image: track.album.images[0]?.url,                  /* Primera imagen del álbum (la más grande) */
        duration_ms: track.duration_ms,
      }
    })
    // Marcar el botón de esta pista como "añadida" durante 3 s
    setAdded(track.id)
    setTimeout(() => setAdded(null), 3000)
  }

  /**
   * Emite el evento `applause` al backend y activa el estado visual
   * de pulsación del botón durante 600 ms.
   */
  const handleApplause = () => {
    socket.emit('applause', { name: userName })
    setApplauding(true)
    setTimeout(() => setApplauding(false), 600)
  }

  /**
   * Registra el voto de estrellas localmente y lo propaga al callback del padre
   * (que a su vez lo envía al backend via socket).
   *
   * @param {number} stars - Número de estrellas seleccionadas (1-5)
   */
  const handleVote = (stars) => {
    setMyVote(stars)  /* Guardar localmente para mostrar confirmación */
    onVote(stars)     /* Propagar al App.jsx → socket.emit('vote') */
  }

  // ── RENDERIZADO ──
  return (
    <div style={styles.container}>

      {/* ── OVERLAYS GLOBALES ── */}
      {/* Modal de votación post-canción: se muestra encima de cualquier tab */}
      {votingWindow && (
        <VotingWindow votingWindow={votingWindow} userName={userName} onVote={handleVote} />
      )}

      {/* Overlay de countdown personal (3, 2, 1) justo antes de cantar */}
      {countdown && countdown > 0 && (
        <div style={styles.countdownOverlay}>
          <span style={styles.countdownNumber}>{countdown}</span>
        </div>
      )}

      {/* Banner superior "¡Prepárate, eres el siguiente!" — se auto-oculta a los 5 s */}
      {showNextBanner && (
        <div style={styles.nextBanner}>
          <div style={styles.nextBannerContent}>
            <span style={styles.nextBannerIcon}>🎤</span>
            <div>
              <p style={styles.nextBannerTitle}>¡Prepárate, eres el siguiente!</p>
              <p style={styles.nextBannerTrack}>{nextTrack?.name} — {nextTrack?.artist}</p>
            </div>
          </div>
          {/* Botón para cerrar el banner manualmente */}
          <button style={styles.nextBannerClose} onClick={onNextDismiss}>✕</button>
        </div>
      )}

      {/* Banner de error cuando se supera el límite de 2 canciones en cola */}
      {queueError && (
        <div style={styles.errorBanner}>
          <span style={styles.errorIcon}>⚠️</span>
          <p style={styles.errorText}>{queueError}</p>
        </div>
      )}

      {/* ── CONTENIDO DE TABS ── */}
      <div style={styles.content}>

        {/* TAB: SESIÓN — Estado general de la sesión de karaoke */}
        {activeTab === 'session' && (
          <div style={styles.tabContent}>
            {/* Saludo personalizado con el nombre del usuario */}
            <p style={styles.sessionName}>Hola, {userName} 👋</p>

            {/* Tarjeta de canción en curso o estado vacío */}
            {currentSinger ? (
              <div style={styles.nowPlayingCard}>
                <p style={styles.nowPlayingLabel}>CANTANDO AHORA</p>
                <p style={styles.nowPlayingSinger}>{currentSinger}</p>
                {/* Badge especial si el cantante actual es el propio usuario */}
                {isSinging && <p style={styles.singingBadge}>🎤 ¡Eres tú!</p>}
              </div>
            ) : (
              <div style={styles.noSongCard}>
                <span style={styles.noSongIcon}>🎙️</span>
                <p style={styles.noSongText}>Sin canción en curso</p>
              </div>
            )}

            {/* Resultado de la última canción (visible durante 8 s tras finalizar) */}
            {lastSongResult && (
              <div style={styles.resultBanner}>
                <p style={styles.resultTitle}>🎤 {lastSongResult.singerName}</p>
                <p style={styles.resultTrack}>{lastSongResult.trackName}</p>
                <div style={styles.resultStats}>
                  {/* Media de estrellas: muestra "Sin votos" si no hubo votaciones */}
                  <span style={styles.resultStat}>
                    ⭐ {lastSongResult.avgStars > 0 ? lastSongResult.avgStars.toFixed(1) : 'Sin votos'}
                  </span>
                  <span style={styles.resultStat}>👏 {lastSongResult.applauseCount}</span>
                  <span style={styles.resultStat}>🗳️ {lastSongResult.totalVotes} votos</span>
                </div>
              </div>
            )}

            {/* Aviso de próxima canción del usuario (complementa el banner superior) */}
            {isNext && nextTrack && (
              <div style={styles.nextUpCard}>
                <p style={styles.nextUpLabel}>A CONTINUACIÓN</p>
                <p style={styles.nextUpTrack}>{nextTrack.name}</p>
                <p style={styles.nextUpArtist}>{nextTrack.artist}</p>
              </div>
            )}

            {/* Cola completa de canciones pendientes con su dueño */}
            <div style={styles.queueSection}>
              <p style={styles.queueHeader}>
                EN COLA{queue.length > 0 ? ` · ${queue.length}` : ''}
              </p>
              {queue.length === 0 ? (
                <div style={styles.queueEmpty}>
                  <span style={styles.queueEmptyIcon}>🎶</span>
                  <p style={styles.queueEmptyText}>La cola está vacía</p>
                  <p style={styles.queueEmptySub}>Añade canciones desde la pestaña Canciones</p>
                </div>
              ) : (
                <div style={styles.queueList}>
                  {queue.map((item, idx) => {
                    const isMine = item.name === userName
                    return (
                      <div
                        key={`${item.track.id}-${idx}`}
                        style={{
                          ...styles.queueItem,
                          ...(isMine ? styles.queueItemMine : {}),
                        }}
                      >
                        <span style={styles.queuePosition}>{idx + 1}</span>
                        {item.track.image && (
                          <img
                            src={item.track.image}
                            alt={item.track.name}
                            style={styles.queueAlbumArt}
                          />
                        )}
                        <div style={styles.queueTrackInfo}>
                          <p style={styles.queueTrackName}>{item.track.name}</p>
                          <p style={styles.queueTrackArtist}>{item.track.artist}</p>
                          <p style={styles.queueOwner}>
                            🎤 {item.name}{isMine ? ' (tú)' : ''}
                          </p>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB: CANCIONES — Buscador y cola de canciones */}
        {activeTab === 'songs' && (
          <div style={styles.tabContent}>
            {/* Formulario de búsqueda de canciones en Spotify */}
            <form onSubmit={handleSearch} style={styles.form}>
              <input
                style={styles.input}
                type="text"
                placeholder="Buscar canción o artista..."
                value={query}
                onChange={e => setQuery(e.target.value)}
              />
              {/* El botón muestra '...' mientras espera la respuesta de la API */}
              <button style={styles.button} type="submit" disabled={loading}>
                {loading ? '...' : 'Buscar'}
              </button>
            </form>

            {/* Lista de resultados de la búsqueda */}
            <div style={styles.results}>
              {results.map(track => (
                <div key={track.id} style={styles.trackCard}>
                  {/* Portada del álbum */}
                  <img
                    src={track.album.images[0]?.url}
                    alt={track.name}
                    style={styles.albumArt}
                  />
                  {/* Nombre y artista de la pista */}
                  <div style={styles.trackInfo}>
                    <p style={styles.trackName}>{track.name}</p>
                    <p style={styles.trackArtist}>{track.artists.map(a => a.name).join(', ')}</p>
                  </div>
                  {/* Botón de añadir: cambia a "✓" durante 3 s tras añadir */}
                  <button
                    style={{
                      ...styles.addButton,
                      background: added === track.id
                        ? '#00fbfb'                                   /* Cyan cuando ya añadida */
                        : 'linear-gradient(135deg, #ff7cf5, #ff51fa)', /* Magenta por defecto */
                      color: added === track.id ? '#005c5c' : '#580058',
                    }}
                    onClick={() => handleAddToQueue(track)}
                    disabled={added === track.id}  /* Deshabilitar para evitar doble envío */
                  >
                    {added === track.id ? '✓' : '+'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB: VOTAR — Estrellas para puntuar al cantante */}
        {activeTab === 'vote' && (
          <div style={styles.voteTabContent}>
            {isSinging ? (
              /* El cantante actual ve un mensaje especial en lugar de las estrellas */
              <>
                <span style={styles.voteIcon}>🎤</span>
                <p style={styles.singerSelfText}>¡Eso fue tuyo!</p>
                <p style={styles.singerSelfSub}>El público está valorando tu actuación</p>
              </>
            ) : currentSinger ? (
              /* Hay alguien cantando: mostrar estrellas para votar */
              <>
                <p style={styles.voteLabel}>VOTANDO A</p>
                <p style={styles.voteSinger}>{currentSinger}</p>
                <div style={styles.starsWrapper}>
                  {/* initialValue permite pre-seleccionar el voto ya emitido */}
                  <StarRating onVote={handleVote} initialValue={myVote || 0} />
                </div>
                {/* Confirmación del voto emitido por el usuario */}
                {myVote && (
                  <p style={styles.myVoteConfirm}>Has votado {myVote} ⭐</p>
                )}
              </>
            ) : (
              /* Sin canción en curso: estado vacío con instrucción */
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

        {/* TAB: APLAUDIR — Botón grande para aplaudir en tiempo real */}
        {activeTab === 'react' && (
          <div style={styles.reactTabContent}>
            <p style={styles.reactTitle}>APLAUDIR</p>
            {/* Botón circular con efecto de pulsación visual al tocar */}
            <button
              style={{
                ...styles.applauseBig,
                // Reducir tamaño y aumentar brillo durante los 600 ms del efecto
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
      {/*
        Se muestra badge en la tab "Votar" cuando:
        - Hay alguien cantando (hasVoteActivity)
        - O hay una ventana de votación abierta (hasVotingWindow)
        - Y el usuario aún no ha votado (!myVote) y no es el cantante (!isSinging)
      */}
      <BottomNav
        activeTab={activeTab}
        onTabChange={setActiveTab}
        hasVoteActivity={!!currentSinger && !isSinging && !myVote}
        hasVotingWindow={!!votingWindow}
      />
    </div>
  )
}
