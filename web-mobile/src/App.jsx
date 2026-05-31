/**
 * App.jsx — Componente raíz de la aplicación web móvil
 *
 * Punto de entrada principal de la web móvil del karaoke.
 * Gestiona la conexión Socket.io con el backend y centraliza
 * todo el estado global de la sesión: usuario, token de Spotify,
 * canción en curso, ventana de votación, resultados y notificaciones.
 *
 * Flujo de navegación:
 *  1. Si no hay userName → muestra JoinScreen (formulario de nombre)
 *  2. Tras hacer join → muestra SearchScreen con todas las funciones
 */

import { useState, useEffect } from 'react'
import { io } from 'socket.io-client'
import JoinScreen from './screens/JoinScreen'
import SearchScreen from './screens/SearchScreen'

// ── CONFIGURACIÓN DE RED ──
/**
 * URL del servidor backend.
 * En producción se inyecta vía variable de entorno VITE_BACKEND_URL (definida en Netlify).
 * En dev local cae al fallback con la IP del PC.
 */
const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://192.168.0.23:3001'

// ── SECRETO DE SESIÓN ──
/**
 * Secreto de sesión que autoriza al invitado frente al backend (Vulns 2/3, issue #21).
 * Llega en la URL del QR (?s=...). Se persiste en localStorage para sobrevivir a
 * recargas y reaperturas del navegador (el invitado ya no tiene el QR delante).
 * Quien abre la web sin escanear el QR no tendrá secreto y el backend lo rechazará
 * cuando SESSION_SECRET esté activo en producción.
 */
const urlSecret = new URLSearchParams(window.location.search).get('s')
if (urlSecret) localStorage.setItem('karaoke_secret', urlSecret)
const SESSION_SECRET = urlSecret || localStorage.getItem('karaoke_secret') || ''

// ── PERSISTENCIA DEL NOMBRE (con expiración) ──
/**
 * El nombre del usuario se guarda en localStorage para rehidratar la sesión si
 * el invitado cambia de app y vuelve. localStorage NO caduca por sí solo, así que
 * sin un TTL el nombre persistía indefinidamente (p. ej. reaparecer con el nombre
 * de una fiesta de la semana anterior). Lo guardamos junto a una marca de tiempo y
 * lo descartamos pasadas 12 h.
 */
const NAME_STORAGE_KEY = 'karaoke_username'
const NAME_TTL_MS = 12 * 60 * 60 * 1000 // 12 horas

/** Lee el nombre persistido si sigue vigente; si caducó o es inválido, lo borra y devuelve null. */
function loadStoredName() {
  const raw = localStorage.getItem(NAME_STORAGE_KEY)
  if (!raw) return null
  try {
    const { name, ts } = JSON.parse(raw)
    if (typeof name === 'string' && typeof ts === 'number' && Date.now() - ts < NAME_TTL_MS) {
      return name
    }
  } catch {
    // Formato antiguo (texto plano) o JSON corrupto → descartar para forzar re-registro
  }
  localStorage.removeItem(NAME_STORAGE_KEY)
  return null
}

/** Persiste el nombre con la marca de tiempo actual (reinicia la ventana de 12 h). */
function saveStoredName(name) {
  localStorage.setItem(NAME_STORAGE_KEY, JSON.stringify({ name, ts: Date.now() }))
}

// ── INSTANCIA DE SOCKET ──
/**
 * Variable de módulo que almacena la instancia de Socket.io.
 * Se inicializa dentro del useEffect para evitar crear múltiples
 * conexiones en renders sucesivos durante el desarrollo con HMR.
 */
let socket = null

/**
 * Componente raíz de la aplicación.
 *
 * Responsabilidades:
 * - Crear y gestionar el ciclo de vida del socket (connect / disconnect)
 * - Escuchar todos los eventos del backend y actualizar el estado global
 * - Decidir qué pantalla renderizar según si el usuario ya se ha unido
 * - Propagar callbacks de acción (join, vote) a las pantallas hijas
 */
export default function App() {
  // ── ESTADO DE SESIÓN ──
  /**
   * Nombre del usuario tras unirse a la sesión.
   * Se inicializa desde localStorage para recuperar la sesión automáticamente
   * si el usuario vuelve a la pestaña después de cambiar de app.
   * null si es la primera vez que entra o si borró la sesión.
   */
  const [userName, setUserName] = useState(loadStoredName)

  /** Indica si el socket está actualmente conectado al backend. */
  const [connected, setConnected] = useState(false)

  /**
   * true si el backend rechazó la conexión por falta de secreto de sesión
   * (handshake `unauthorized`). Ocurre al abrir la web sin escanear el QR.
   * Sirve para mostrar un mensaje claro en vez de un "Conectando..." infinito.
   */
  const [authError, setAuthError] = useState(false)

  // ── ESTADO DE NOTIFICACIONES ──
  /**
   * true cuando el backend notifica que este usuario es el siguiente en cantar.
   * Se activa con el evento `you_are_next` (35 s antes de que empiece la canción).
   */
  const [isNext, setIsNext] = useState(false)

  /**
   * Controla solo la visibilidad del banner superior "¡Prepárate, eres el siguiente!".
   * Se separa de `isNext` para poder auto-ocultar el banner a los 5 s sin afectar a
   * la tarjeta persistente "A CONTINUACIÓN" del contenido (que sigue con `isNext`).
   */
  const [showNextBanner, setShowNextBanner] = useState(false)

  /** Datos de la pista que corresponde cantar al usuario cuando isNext es true. */
  const [nextTrack, setNextTrack] = useState(null)

  /**
   * Mensaje de error cuando el usuario supera el límite de canciones en cola (2).
   * Se limpia automáticamente tras 4 segundos.
   */
  const [queueError, setQueueError] = useState(null)

  /**
   * Número del countdown personal (3 → 2 → 1) justo antes de que el cantante
   * empiece su canción. Se resetea a null tras cada segundo para poder volver
   * a disparar la animación en el siguiente valor.
   */
  const [countdown, setCountdown] = useState(null)

  // ── ESTADO DE LA CANCIÓN EN CURSO ──
  /**
   * Nombre del cantante actual, sincronizado con el evento `track_update`
   * y `voting_window_open` del backend.
   * null cuando no hay canción en reproducción.
   */
  const [currentSinger, setCurrentSinger] = useState(null)

  // ── ESTADO DE VOTACIÓN ──
  /**
   * Datos de la ventana de votación post-canción.
   * Formato: { singerName, duration, openedAt }
   * null cuando la ventana está cerrada.
   */
  const [votingWindow, setVotingWindow] = useState(null)

  /**
   * Resultado de la última canción finalizada.
   * Formato: { singerName, trackName, avgStars, applauseCount, totalVotes }
   * Se muestra durante 8 s y luego se limpia automáticamente.
   */
  const [lastSongResult, setLastSongResult] = useState(null)

  /**
   * Cola actual de canciones pendientes con el nombre del usuario que la pidió.
   * Formato: [{ name, track: { id, name, artist, image, duration_ms } }, ...]
   * Sincronizada con el evento `queue_updated` del backend.
   */
  const [queue, setQueue] = useState([])

  // ── EFECTOS: CONEXIÓN Y EVENTOS SOCKET ──
  useEffect(() => {
    // Crear la conexión forzando transporte WebSocket (evita polling HTTP)
    socket = io(BACKEND_URL, {
      transports: ['websocket'],
      // Secreto de sesión validado por io.use() en el backend (Vulns 1/4)
      auth: { secret: SESSION_SECRET },
    })

    // Eventos de conexión básicos
    socket.on('connect', () => {
      setConnected(true)
      setAuthError(false)
      /**
       * Re-registrar al usuario automáticamente en cada (re)conexión.
       * Esto cubre dos casos:
       *  1. El usuario vuelve a la pestaña después de cambiar de app y el socket
       *     se había desconectado → Socket.io reconecta y aquí re-emitimos register.
       *  2. La página se recargó y userName se recuperó de localStorage →
       *     al conectar por primera vez también registramos sin pasar por JoinScreen.
       *
       * Leemos directamente de localStorage (no del estado) para evitar
       * el problema de closure estático dentro del useEffect.
       */
      const storedName = loadStoredName()
      if (storedName) {
        socket.emit('register', { role: 'user', name: storedName })
        // Rehidratar el estado de la canción en curso. Sin esto, tras cerrar y
        // reabrir el navegador `currentSinger` queda en null hasta el próximo
        // cambio de canción y se pierde el botón de votar al cantante actual.
        socket.emit('request_current_track')
      }
    })
    socket.on('disconnect', () => setConnected(false))

    /**
     * El backend rechaza el handshake con Error('unauthorized') cuando el socket
     * no envía un secreto de sesión válido (io.use). socket.io-client propaga ese
     * mensaje en `err.message`. Distinguimos ese caso (falta el QR) de otros
     * errores transitorios (p. ej. Render Free despertando), que se mantienen como
     * "Conectando...".
     */
    socket.on('connect_error', (err) => {
      if (err.message === 'unauthorized') setAuthError(true)
    })

    // El backend avisa 35 s antes de que toque cantar: mostrar banner de aviso
    socket.on('you_are_next', ({ track }) => {
      setIsNext(true)
      setNextTrack(track)
      // El banner superior se muestra y se auto-oculta a los 5 s (la tarjeta
      // "A CONTINUACIÓN" permanece mientras isNext siga activo).
      setShowNextBanner(true)
      setTimeout(() => setShowNextBanner(false), 5000)
    })

    // El usuario intentó añadir más canciones de las permitidas (límite: 2)
    socket.on('queue_limit_reached', ({ message }) => {
      setQueueError(message)
      // Limpiar el error tras 4 s para que el banner desaparezca solo
      setTimeout(() => setQueueError(null), 4000)
    })

    /**
     * Countdown personal: el backend envía los valores 3, 2 y 1 con 1 s de intervalo.
     * Se resetea a null tras 1 s para que la animación pueda volver a dispararse
     * en el siguiente número (sin null entre valores el estado no cambiaría).
     */
    socket.on('countdown_personal', ({ count }) => {
      setCountdown(count)
      setTimeout(() => setCountdown(null), 1000)
    })

    /**
     * Nueva canción en reproducción:
     * - Actualizar el cantante actual
     * - Limpiar el resultado de la canción anterior (ya no es relevante)
     * - Cerrar la ventana de votación si quedaba abierta
     */
    socket.on('track_update', (track) => {
      setCurrentSinger(track.singerName || null)
      setLastSongResult(null)
      setVotingWindow(null)
      // Al empezar una canción nueva, el aviso "eres el siguiente" deja de ser
      // válido: limpiamos isNext/nextTrack para que la tarjeta "A CONTINUACIÓN"
      // desaparezca sola (antes solo se quitaba recargando la página, porque
      // isNext únicamente se reseteaba en session_ended).
      setIsNext(false)
      setNextTrack(null)
    })

    /**
     * El backend abre la ventana de votación al terminar una canción.
     * Se guarda la hora de apertura para poder calcular el tiempo restante
     * en caso de que el componente se monte tarde.
     */
    socket.on('voting_window_open', ({ singerName, duration }) => {
      setCurrentSinger(singerName)
      setVotingWindow({ singerName, duration, openedAt: Date.now() })
    })

    // El backend cierra la ventana de votación (transcurridos los 10 s)
    socket.on('voting_window_closed', () => {
      setVotingWindow(null)
    })

    /**
     * Resultado de la canción que acaba de terminar.
     * Se muestra 8 s en la tab de Sesión y luego se limpia.
     * También se limpia el cantante actual porque ya no hay nadie cantando.
     */
    socket.on('song_result', ({ song }) => {
      setLastSongResult(song)
      setCurrentSinger(null)
      setTimeout(() => setLastSongResult(null), 8000)
    })

    // Cola actualizada por el backend (al añadir, quitar o avanzar canciones)
    socket.on('queue_updated', ({ queue }) => {
      setQueue(queue || [])
    })

    /**
     * El backend notifica que la sesión ha terminado (la TV se cerró y no
     * reconectó en 15 s). Resetear el cliente al estado inicial: borrar nombre
     * persistido, limpiar todos los estados de sesión y volver a JoinScreen.
     */
    socket.on('session_ended', () => {
      localStorage.removeItem(NAME_STORAGE_KEY)
      setUserName(null)
      setQueue([])
      setCurrentSinger(null)
      setVotingWindow(null)
      setLastSongResult(null)
      setIsNext(false)
      setShowNextBanner(false)
      setNextTrack(null)
    })

    // Limpiar la conexión al desmontar el componente (HMR / cierre de pestaña)
    return () => socket?.disconnect()
  }, [])

  // ── HANDLERS DE ACCIÓN ──

  /**
   * Registra al usuario en el backend con su nombre y cambia la pantalla
   * de JoinScreen a SearchScreen actualizando el estado local.
   *
   * @param {string} name - Nombre elegido por el usuario (ya sanitizado)
   */
  const handleJoin = (name) => {
    // Persistir el nombre (con timestamp) para recuperar la sesión si el usuario
    // cambia de app. Caduca a las 12 h (ver loadStoredName).
    saveStoredName(name)
    socket.emit('register', { role: 'user', name })
    setUserName(name)
  }

  /**
   * Envía el voto de estrellas del usuario al backend.
   * No hace nada si el usuario aún no se ha unido (guarda por si acaso).
   *
   * @param {number} stars - Puntuación elegida (1-5)
   */
  const handleVote = (stars) => {
    if (!userName) return
    socket.emit('vote', { userName, stars })
  }

  // ── RENDERIZADO ──

  // Pantalla de entrada: el usuario todavía no ha introducido su nombre
  if (!userName) {
    return <JoinScreen onJoin={handleJoin} connected={connected} authError={authError} />
  }

  // Pantalla principal: se pasa todo el estado global como props
  return (
    <SearchScreen
      userName={userName}
      socket={socket}
      backendUrl={BACKEND_URL}
      sessionSecret={SESSION_SECRET}
      isNext={isNext}
      showNextBanner={showNextBanner}
      nextTrack={nextTrack}
      onNextDismiss={() => setShowNextBanner(false)}
      queueError={queueError}
      countdown={countdown}
      currentSinger={currentSinger}
      votingWindow={votingWindow}
      lastSongResult={lastSongResult}
      queue={queue}
      onVote={handleVote}
    />
  )
}
