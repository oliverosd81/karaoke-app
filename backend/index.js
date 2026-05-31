require('dotenv').config()
const express = require('express')
const http = require('http')
const { Server } = require('socket.io')
const cors = require('cors')
const axios = require('axios')

const app = express()
const server = http.createServer(app)

const rawOrigins = process.env.ALLOWED_ORIGINS || '*'
const allowedOrigins = rawOrigins === '*' ? '*' : rawOrigins.split(',').map(o => o.trim())

// ── SECRETO DE SESIÓN (Vulns 2, 3 y 4 — issue #21) ──────────────────────────
// Credencial compartida que autentica a los clientes legítimos frente al backend
// público: la TV la lleva en su build (.env) y los invitados la reciben en la URL
// del QR (?s=...). Sin esto, cualquiera en internet podía llamar a /spotify/* con
// curl, sobrescribir el token o conectarse al socket para abusar de eventos.
//
// FAIL-OPEN si no está configurado: permite un despliegue por fases sin romper la
// producción. Orden recomendado: desplegar backend → rebuild/reinstalar TV con el
// secreto → deploy web → y por último definir SESSION_SECRET en Render para activar
// la validación (en ese momento los clientes antiguos sin secreto dejan de pasar).
const SESSION_SECRET = process.env.SESSION_SECRET || null
if (!SESSION_SECRET) {
  console.warn('[SEGURIDAD] SESSION_SECRET no definido — /spotify/* y el socket quedan SIN autenticación. Definir en producción.')
}

const io = new Server(server, {
  cors: { origin: allowedOrigins }
})

// Autenticación del handshake de Socket.io: solo se aceptan sockets que envíen el
// secreto en handshake.auth.secret. Cierra las conexiones anónimas que permitían
// filtrar el token (Vuln 1) y abusar de eventos sensibles como play_with_countdown.
io.use((socket, next) => {
  if (!SESSION_SECRET) return next()
  if (socket.handshake.auth?.secret === SESSION_SECRET) return next()
  next(new Error('unauthorized'))
})

app.use(cors({ origin: allowedOrigins }))
app.use(express.json())

// Middleware de autenticación para todas las rutas /spotify/*. Exige el secreto en
// la cabecera 'x-session-secret'. Cierra Vuln 2 (endpoints sin auth) y Vuln 3
// (sobrescritura del token vía POST /spotify/token), explotables con curl.
function requireSessionSecret(req, res, next) {
  if (!SESSION_SECRET) return next()
  if (req.get('x-session-secret') === SESSION_SECRET) return next()
  res.status(401).json({ error: 'Unauthorized' })
}
app.use('/spotify', requireSessionSecret)

app.get('/health', (req, res) => res.json({ status: 'ok' }))

app.post('/auth/token', async (req, res) => {
  const { code } = req.body
  console.log('Código recibido:', code ? 'SI' : 'NO')
  try {
    const response = await axios.post(
      'https://accounts.spotify.com/api/token',
      new URLSearchParams({
        grant_type: 'authorization_code',
        code,
        redirect_uri: process.env.SPOTIFY_REDIRECT_URI,
      }),
      {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          Authorization: `Basic ${Buffer.from(
            `${process.env.SPOTIFY_CLIENT_ID}:${process.env.SPOTIFY_CLIENT_SECRET}`
          ).toString('base64')}`,
        },
      }
    )
    console.log('Token obtenido OK')
    res.json(response.data)
  } catch (err) {
    console.log('Error Spotify:', err.response?.data || err.message)
    res.status(400).json({ error: err.response?.data || err.message })
  }
})

app.post('/auth/refresh', async (req, res) => {
  const { refresh_token } = req.body
  try {
    const response = await axios.post(
      'https://accounts.spotify.com/api/token',
      new URLSearchParams({
        grant_type: 'refresh_token',
        refresh_token,
      }),
      {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          Authorization: `Basic ${Buffer.from(
            `${process.env.SPOTIFY_CLIENT_ID}:${process.env.SPOTIFY_CLIENT_SECRET}`
          ).toString('base64')}`,
        },
      }
    )
    res.json(response.data)
  } catch (err) {
    res.status(400).json({ error: err.response?.data || err.message })
  }
})

let spotifyToken = null

app.post('/spotify/token', (req, res) => {
  const { access_token } = req.body
  if (access_token) {
    spotifyToken = access_token
    console.log('Token Spotify recibido:', access_token.substring(0, 20) + '...')
  }
  res.json({ ok: true })
})

app.get('/spotify/devices', async (req, res) => {
  try {
    const response = await axios.get('https://api.spotify.com/v1/me/player/devices', {
      headers: { Authorization: `Bearer ${spotifyToken}` }
    })
    res.json(response.data)
  } catch (err) {
    res.status(400).json({ error: err.response?.data || err.message })
  }
})

app.post('/spotify/play', async (req, res) => {
  const { device_id, uri } = req.body
  try {
    await axios.put(
      `https://api.spotify.com/v1/me/player/play${device_id ? `?device_id=${device_id}` : ''}`,
      uri ? { uris: [uri] } : {},
      { headers: { Authorization: `Bearer ${spotifyToken}` } }
    )
    res.json({ ok: true })
  } catch (err) {
    res.status(400).json({ error: err.response?.data || err.message })
  }
})

app.post('/spotify/pause', async (req, res) => {
  try {
    await axios.put('https://api.spotify.com/v1/me/player/pause', {}, {
      headers: { Authorization: `Bearer ${spotifyToken}` }
    })
    res.json({ ok: true })
  } catch (err) {
    res.status(400).json({ error: err.response?.data || err.message })
  }
})

app.post('/spotify/next', async (req, res) => {
  try {
    await axios.post('https://api.spotify.com/v1/me/player/next', {}, {
      headers: { Authorization: `Bearer ${spotifyToken}` }
    })
    res.json({ ok: true })
  } catch (err) {
    res.status(400).json({ error: err.response?.data || err.message })
  }
})

app.post('/spotify/previous', async (req, res) => {
  try {
    await axios.post('https://api.spotify.com/v1/me/player/previous', {}, {
      headers: { Authorization: `Bearer ${spotifyToken}` }
    })
    res.json({ ok: true })
  } catch (err) {
    res.status(400).json({ error: err.response?.data || err.message })
  }
})

app.get('/spotify/current', async (req, res) => {
  try {
    const response = await axios.get('https://api.spotify.com/v1/me/player/currently-playing', {
      headers: { Authorization: `Bearer ${spotifyToken}` }
    })
    res.json(response.data || {})
  } catch (err) {
    res.status(400).json({ error: err.response?.data || err.message })
  }
})

app.get('/spotify/search', async (req, res) => {
  const { q } = req.query
  // SEGURIDAD (Vuln 1): solo se usa el token global server-side. No se acepta un
  // token del cliente vía header para evitar inyección de tokens arbitrarios.
  if (!spotifyToken) return res.status(401).json({ error: 'No token' })
  try {
    const response = await axios.get(
      `https://api.spotify.com/v1/search?q=${encodeURIComponent(q)}&type=track&limit=10`,
      { headers: { Authorization: `Bearer ${spotifyToken}` } }
    )
    res.json(response.data)
  } catch (err) {
    console.log('Search error:', JSON.stringify(err.response?.data))
    if (err.response?.status === 401) {
      requestTokenFromTV()
    }
    res.status(400).json({ error: err.response?.data || err.message })
  }
})

// ─── Estado global ────────────────────────────────────────────────────────────

// Timeout pendiente para limpiar la cola tras la desconexión prolongada de la
// TV. Si la TV reconecta antes de la ventana de gracia (5 min), se cancela.
let tvDisconnectTimeout = null

// Vacía la cola, los datos de la sesión y los usuarios registrados, y avisa
// a todos los móviles para que vuelvan a JoinScreen. Centralizado en una
// función porque se invoca desde dos sitios: explícitamente vía el evento
// 'end_session' (botón "Salir de la app" en la TV) y tras el grace period
// de desconexión de la TV.
const endSession = () => {
  connectedClients.queue = []
  sessionData = { songs: [], currentSong: null }
  votingSong = null
  io.emit('queue_updated', { queue: [] })
  io.emit('session_ended')
  connectedClients.users = []
  if (tvDisconnectTimeout) {
    clearTimeout(tvDisconnectTimeout)
    tvDisconnectTimeout = null
  }
}

// Cuando alguna llamada a la API de Spotify devuelve 401 (token caducado), le
// pedimos a la TV que refresque y reenvíe el token. La TV es la única que tiene
// el refresh_token, así que el backend no puede renovar el access_token por sí
// mismo. Throttle para no spammear si fallan varias llamadas seguidas.
let lastTokenRequestAt = 0
const requestTokenFromTV = () => {
  if (!connectedClients.tv) return
  const now = Date.now()
  if (now - lastTokenRequestAt < 5000) return  // máx 1 petición cada 5s
  lastTokenRequestAt = now
  console.log('Token Spotify rechazado por Spotify (401) — pidiendo refresh a la TV')
  io.to(connectedClients.tv).emit('request_token')
}

const connectedClients = {
  tv: null,
  users: [],
  queue: []
}

let spotifyCurrentTrack = null
let lastTrackId = null
let notifiedAt60 = false
let notifiedAt35 = false
let trackEndHandled = false

// ─── Sistema de votación ──────────────────────────────────────────────────────

let sessionData = {
  songs: [],
  currentSong: null
}

/**
 * Canción que está actualmente en su ventana de votación post-canción.
 * Cuando una canción termina la sacamos de `currentSong` y la guardamos aquí
 * durante los 10 s de la ventana, de modo que el handler 'vote' siga aceptando
 * los votos del "votar ahora" (antes se descartaban porque currentSong ya era
 * null al abrir la ventana). null cuando no hay ventana abierta.
 */
let votingSong = null

const startSongTracking = (track, singerName) => {
  sessionData.currentSong = {
    trackId: track.id,
    trackName: track.name,
    artist: track.artist,
    singerName,
    votes: {},
    applauseCount: 0,
    startedAt: Date.now(),
  }
}

/**
 * Abre la ventana de votación de la canción que acaba de terminar.
 *
 * En lugar de finalizar la canción inmediatamente (lo que ponía currentSong a
 * null y hacía que el handler 'vote' rechazara los votos de la ventana), la
 * movemos a `votingSong` para que siga recibiendo votos durante los 10 s. Al
 * cerrarse la ventana se finaliza con TODOS los votos y se emite el resultado.
 */
const openVotingWindow = () => {
  if (!sessionData.currentSong) return

  votingSong = sessionData.currentSong
  sessionData.currentSong = null

  io.emit('voting_window_open', {
    singerName: votingSong.singerName,
    duration: 10000,
  })

  setTimeout(() => {
    const finishedSong = finalizeVotingSong()
    io.emit('voting_window_closed')
    if (finishedSong) io.emit('song_result', { song: finishedSong })
  }, 10000)
}

/**
 * Cierra la ventana de votación: calcula la media de estrellas con todos los
 * votos recibidos (durante la canción y durante la ventana), archiva la canción
 * en el historial de la sesión y la devuelve para emitir su resultado.
 */
const finalizeVotingSong = () => {
  if (!votingSong) return null

  const song = votingSong
  votingSong = null

  const voteValues = Object.values(song.votes)
  const avgStars = voteValues.length > 0
    ? voteValues.reduce((a, b) => a + b, 0) / voteValues.length
    : 0

  const finishedSong = {
    ...song,
    avgStars: Math.round(avgStars * 10) / 10,
    totalVotes: voteValues.length,
    finishedAt: Date.now(),
  }

  sessionData.songs.push(finishedSong)

  return finishedSong
}

const calculateRanking = () => {
  const singerMap = {}

  for (const song of sessionData.songs) {
    if (!singerMap[song.singerName]) {
      singerMap[song.singerName] = {
        singerName: song.singerName,
        songs: [],
        totalApplause: 0,
        totalVotes: 0,
        avgStars: 0,
        songCount: 0,
        score: 0,
      }
    }

    const singer = singerMap[song.singerName]
    singer.songs.push({
      trackName: song.trackName,
      artist: song.artist,
      avgStars: song.avgStars,
      totalVotes: song.totalVotes,
      applauseCount: song.applauseCount,
    })
    singer.totalApplause += song.applauseCount
    singer.totalVotes += song.totalVotes
  }

  for (const singer of Object.values(singerMap)) {
    const songsWithVotes = singer.songs.filter(s => s.totalVotes > 0)
    singer.avgStars = songsWithVotes.length > 0
      ? Math.round(
          songsWithVotes.reduce((a, s) => a + s.avgStars, 0) /
          songsWithVotes.length * 10
        ) / 10
      : 0
    singer.songCount = singer.songs.length
    singer.score = Math.round(
      (singer.avgStars / 5) * 70 +
      Math.min(singer.totalApplause / 50, 1) * 30
    )
  }

  return Object.values(singerMap).sort((a, b) => b.score - a.score)
}

// ─── Sistema de batching de aplausos ─────────────────────────────────────────

let applauseBatch = {}
let applauseBatchTimer = null

const flushApplauseBatch = () => {
  if (Object.keys(applauseBatch).length === 0) return

  const totalCount = Object.values(applauseBatch).reduce((a, b) => a + b, 0)

  if (sessionData.currentSong) {
    sessionData.currentSong.applauseCount += totalCount
  }

  io.emit('clap_burst', {
    count: totalCount,
    users: { ...applauseBatch }
  })

  applauseBatch = {}
  applauseBatchTimer = null
}

// ─── Countdown ────────────────────────────────────────────────────────────────

const startCountdown = (targetSocketId) => {
  let count = 3
  io.emit('countdown', { count })
  if (targetSocketId) io.to(targetSocketId).emit('countdown_personal', { count })

  const interval = setInterval(() => {
    count--
    if (count > 0) {
      io.emit('countdown', { count })
      if (targetSocketId) io.to(targetSocketId).emit('countdown_personal', { count })
    } else {
      clearInterval(interval)
    }
  }, 1000)
}

// ─── Polling de Spotify ───────────────────────────────────────────────────────

const pollCurrentTrack = async () => {
  if (!spotifyToken) return
  try {
    const response = await axios.get(
      'https://api.spotify.com/v1/me/player/currently-playing',
      { headers: { Authorization: `Bearer ${spotifyToken}` } }
    )

    if (response.data && response.data.item) {
      const track = {
        id: response.data.item.id,
        name: response.data.item.name,
        artist: response.data.item.artists.map(a => a.name).join(', '),
        album: response.data.item.album.name,
        image: response.data.item.album.images[0]?.url,
        duration_ms: response.data.item.duration_ms,
        progress_ms: response.data.progress_ms,
        is_playing: response.data.is_playing,
      }

      if (track.id !== lastTrackId) {
        // Finalizar canción anterior: abrir la ventana de votación (los votos
        // del "votar ahora" se siguen registrando durante los 10 s de ventana).
        if (lastTrackId && sessionData.currentSong) {
          openVotingWindow()
        }

        lastTrackId = track.id
        spotifyCurrentTrack = track
        notifiedAt60 = false
        notifiedAt35 = false
        trackEndHandled = false

        const currentSinger = connectedClients.queue[0]
        if (currentSinger) {
          startSongTracking(track, currentSinger.name)
        }

        if (connectedClients.queue.length > 0) {
          connectedClients.queue.shift()
          io.emit('queue_updated', { queue: connectedClients.queue })
        }

        io.emit('track_update', { ...track, singerName: currentSinger?.name || null })
      } else {
        spotifyCurrentTrack = track
        io.emit('progress_update', {
          progress_ms: track.progress_ms,
          is_playing: track.is_playing,
        })

        const timeRemaining = track.duration_ms - track.progress_ms

        if (
          timeRemaining <= 3000 &&
          timeRemaining > 0 &&
          !trackEndHandled &&
          track.is_playing
        ) {
          trackEndHandled = true

          // Abrir ventana de votación cuando termina la canción (~3s)
          setTimeout(() => {
            openVotingWindow()
          }, 3000)

          if (connectedClients.queue.length > 0) {
            const nextItem = connectedClients.queue[0]
            console.log(`Auto-avance programado: ${nextItem.track.name}`)
            const userSocket = connectedClients.users.find(u => u.name === nextItem.name)

            // Countdown después de: ~3s fin + 10s votación + 6s resultado = 19s desde trigger
            setTimeout(() => {
              startCountdown(userSocket?.socketId)

              // Reproducir la siguiente canción 4s después del countdown
              setTimeout(async () => {
                try {
                  const devicesResponse = await axios.get(
                    'https://api.spotify.com/v1/me/player/devices',
                    { headers: { Authorization: `Bearer ${spotifyToken}` } }
                  )
                  const devices = devicesResponse.data.devices || []
                  const activeDevice = devices.find(d => d.is_active) || devices[0]
                  if (!activeDevice) return

                  await axios.put(
                    `https://api.spotify.com/v1/me/player/play?device_id=${activeDevice.id}`,
                    { uris: [nextItem.track.uri] },
                    { headers: { Authorization: `Bearer ${spotifyToken}` } }
                  )
                  console.log(`Reproduciendo automáticamente: ${nextItem.track.name}`)
                } catch (err) {
                  console.log('Error auto-avance:', err.response?.data || err.message)
                }
              }, 4000)
            }, 19000)
          } else {
            setTimeout(() => {
              io.emit('queue_empty')
            }, 19000)
          }
        }

        if (
          timeRemaining <= 60000 &&
          !notifiedAt60 &&
          connectedClients.queue.length > 0 &&
          track.is_playing
        ) {
          notifiedAt60 = true
          const nextUser = connectedClients.queue[0]
          console.log(`Show next up en TV — quedan ${Math.round(timeRemaining / 1000)}s`)
          io.emit('show_next_up', {
            name: nextUser.name,
            track: nextUser.track,
          })
        }

        if (
          timeRemaining <= 35000 &&
          !notifiedAt35 &&
          connectedClients.queue.length > 0 &&
          track.is_playing
        ) {
          notifiedAt35 = true
          const nextUser = connectedClients.queue[0]
          const userSocket = connectedClients.users.find(u => u.name === nextUser.name)
          if (userSocket) {
            console.log(`Notificando a ${nextUser.name} — quedan ${Math.round(timeRemaining / 1000)}s`)
            io.to(userSocket.socketId).emit('you_are_next', {
              track: nextUser.track,
            })
          }
        }
      }
    } else if (response.status === 204 || !response.data) {
      if (connectedClients.queue.length === 0 && spotifyCurrentTrack) {
        spotifyCurrentTrack = null
        io.emit('queue_empty')
      }
    }
  } catch (err) {
    if (err.response?.status === 401) {
      requestTokenFromTV()
    }
    // resto: silencioso
  }
}

setInterval(pollCurrentTrack, 1000)

// ─── Socket.io ────────────────────────────────────────────────────────────────

io.on('connection', (socket) => {
  console.log('Cliente conectado:', socket.id)

  socket.on('register', ({ role, name }) => {
    if (role === 'tv') {
      // Si había un timeout de limpieza pendiente, cancelar — la TV reconectó
      // antes de que expirase la ventana de gracia.
      if (tvDisconnectTimeout) {
        clearTimeout(tvDisconnectTimeout)
        tvDisconnectTimeout = null
        console.log('TV reconectada antes del timeout — cola preservada')
      }
      connectedClients.tv = socket.id
      console.log('TV registrada:', socket.id)
      // El token de Spotify vive en memoria. Cuando el backend se reinicia
      // (deploys, sleep en Render Free) lo perdemos. Si no lo tenemos al
      // registrar la TV, le pedimos que nos lo reenvíe.
      if (!spotifyToken) {
        console.log('No hay token de Spotify en memoria → solicitando a la TV')
        socket.emit('request_token')
      }
    } else if (role === 'user') {
      connectedClients.users.push({ socketId: socket.id, name })
      console.log('Usuario registrado:', name)
      io.to(connectedClients.tv).emit('user_joined', { name })
      // SEGURIDAD (Vuln 1): NO se emite el access token de Spotify al móvil.
      // El token concede scopes amplios (email, perfil, modify-playback) y vive
      // server-side. Las búsquedas del móvil pasan por el proxy /spotify/search,
      // que usa el token global del backend sin exponerlo al cliente.
      socket.emit('queue_updated', { queue: connectedClients.queue })
    }
  })

  socket.on('applause', ({ name }) => {
    applauseBatch[name] = (applauseBatch[name] || 0) + 1
    if (!applauseBatchTimer) {
      applauseBatchTimer = setTimeout(flushApplauseBatch, 150)
    }
  })

  socket.on('vote', ({ userName, stars }) => {
    // Durante la ventana de votación post-canción la canción vive en votingSong
    // (currentSong ya es null); durante la reproducción vive en currentSong.
    // Priorizamos votingSong: la ventana es el momento explícito de votar.
    const target = votingSong || sessionData.currentSong
    if (!target) return
    if (userName === target.singerName) return
    target.votes[userName] = stars
    console.log(`Voto de ${userName}: ${stars} estrellas`)
    const voteCount = Object.keys(target.votes).length
    io.emit('vote_update', { voteCount })
  })

  socket.on('request_ranking', () => {
    const ranking = calculateRanking()
    io.emit('ranking_data', { ranking })
  })

  socket.on('request_song_result', () => {
    if (sessionData.songs.length > 0) {
      const lastSong = sessionData.songs[sessionData.songs.length - 1]
      io.emit('song_result', { song: lastSong })
    }
  })

  socket.on('add_to_queue', ({ name, track }) => {
    const userSongsInQueue = connectedClients.queue.filter(
      item => item.name === name
    ).length

    if (userSongsInQueue >= 2) {
      socket.emit('queue_limit_reached', {
        message: 'Ya tienes 2 canciones en la cola. Espera a que suene una antes de añadir más.'
      })
      return
    }

    console.log(`${name} añadió: ${track.name}`)
    connectedClients.queue.push({ name, track })
    io.emit('queue_updated', { queue: connectedClients.queue })
    socket.emit('queue_add_success', { track })
  })

  socket.on('request_current_track', () => {
    if (spotifyCurrentTrack) {
      // Incluir singerName para que el móvil pueda mostrar el botón de votar
      // al rehidratar el estado tras reconectarse (cierre/apertura del navegador).
      socket.emit('track_update', {
        ...spotifyCurrentTrack,
        singerName: (sessionData.currentSong || votingSong)?.singerName || null,
      })
    }
  })

  socket.on('play_with_countdown', async ({ track, userName }) => {
    // SEGURIDAD (Vuln 4): solo la TV registrada puede iniciar reproducción. Sin
    // esto cualquier socket podía reproducir URIs arbitrarias en la cuenta del
    // dueño, saltándose cola, límites por usuario y rotación. Mismo patrón que
    // el handler 'disconnect'.
    if (socket.id !== connectedClients.tv) return
    const userSocket = connectedClients.users.find(u => u.name === userName)
    startCountdown(userSocket?.socketId)

    setTimeout(async () => {
      try {
        const devicesResponse = await axios.get(
          'https://api.spotify.com/v1/me/player/devices',
          { headers: { Authorization: `Bearer ${spotifyToken}` } }
        )
        const devices = devicesResponse.data.devices || []
        const activeDevice = devices.find(d => d.is_active) || devices[0]

        if (!activeDevice) {
          console.log('No hay dispositivos Spotify disponibles')
          return
        }

        await axios.put(
          `https://api.spotify.com/v1/me/player/play?device_id=${activeDevice.id}`,
          { uris: [track.uri] },
          { headers: { Authorization: `Bearer ${spotifyToken}` } }
        )
        console.log(`Reproduciendo: ${track.name} en ${activeDevice.name}`)
      } catch (err) {
        console.log('Error play:', err.response?.data || err.message)
      }
    }, 4000)
  })

  // Termina la sesión: limpia cola, datos de canciones y notifica a los móviles
  // para que vuelvan a JoinScreen. Se invoca tanto explícitamente (handler
  // 'end_session' desde el botón Salir de la TV) como tras un grace period
  // muy largo de desconexión de la TV.
  socket.on('end_session', () => {
    console.log('end_session recibido — limpiando sesión por petición del cliente')
    endSession()
  })

  socket.on('disconnect', () => {
    const wasTV = socket.id === connectedClients.tv
    connectedClients.users = connectedClients.users.filter(
      u => u.socketId !== socket.id
    )

    if (wasTV) {
      // La TV se cerró o desconectó. Damos un grace period largo (5 min) para
      // tolerar deploys del backend, sleeps de Render Free, parpadeos de wifi
      // o reinicios del Fire TV. Si reconecta dentro de la ventana, el handler
      // `register` cancela el timeout. Para cierres voluntarios usar el botón
      // "Salir de la app" en RankingScreen → emite 'end_session' al instante.
      connectedClients.tv = null
      console.log('TV desconectada — limpiando sesión en 5 min si no reconecta')
      tvDisconnectTimeout = setTimeout(() => {
        console.log('TV no reconectó tras 5 min — limpiando sesión')
        endSession()
      }, 5 * 60 * 1000)
    }
    console.log('Cliente desconectado:', socket.id)
  })
})

const PORT = process.env.PORT || 3001
server.listen(PORT, () => console.log(`Servidor corriendo en puerto ${PORT}`))